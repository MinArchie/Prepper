/**
 * Optional AI layer.
 *
 * Every feature that calls this must work without it. The key is the user's own
 * Google AI Studio key, kept in this device's IndexedDB and sent only to
 * Google's endpoint. If there's no key, callers get `null` and fall back to the
 * offline content.
 */

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Free-tier friendly. Change here if Google renames the tier's model. */
export const DEFAULT_MODEL = 'gemini-2.5-flash';

export class AIUnavailable extends Error {}

export function hasKey(key: string | undefined): boolean {
  return !!key && key.trim().length > 20;
}

export interface GenerateOptions {
  key: string;
  prompt: string;
  system?: string;
  model?: string;
  signal?: AbortSignal;
  /** Lower for factual extraction, higher for drafting answers. */
  temperature?: number;
}

export async function generate({
  key,
  prompt,
  system,
  model = DEFAULT_MODEL,
  signal,
  temperature = 0.6,
}: GenerateOptions): Promise<string> {
  if (!hasKey(key)) {
    throw new AIUnavailable('No API key set. Add one in Settings to enable this.');
  }

  let res: Response;
  try {
    res = await fetch(`${ENDPOINT}/${model}:generateContent?key=${encodeURIComponent(key.trim())}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        generationConfig: { temperature, maxOutputTokens: 4096 },
      }),
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new AIUnavailable("Couldn't reach Google — check your connection.");
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.error?.message ?? detail;
    } catch {
      /* keep the status */
    }
    if (res.status === 400 && /API key/i.test(detail)) {
      throw new AIUnavailable('That API key was rejected. Re-check it in Settings.');
    }
    if (res.status === 429) {
      throw new AIUnavailable("You've hit the free tier's rate limit. Wait a minute and retry.");
    }
    throw new AIUnavailable(detail);
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts
    ?.map((p: any) => p?.text ?? '')
    .join('')
    .trim();

  if (!text) {
    const reason = data?.candidates?.[0]?.finishReason;
    throw new AIUnavailable(
      reason ? `The model returned nothing (${reason}). Try rephrasing.` : 'Empty response.',
    );
  }
  return text;
}

/* --- Task-specific prompts ---------------------------------------------- */

const INTERVIEW_COACH_SYSTEM = `You coach a final-year computer science student through technical interviews.

Context that shapes every answer:
- They are early in their coding journey and are candid about it. Never assume prior fluency.
- They work a full-time internship 9am-8pm alongside classes. Their time is scarce, so be dense and skip filler.
- They read this on a phone, often on the way to an interview.

Rules:
- Plain, direct language. No cheerleading, no "great question", no restating the prompt.
- Concrete over abstract: name the actual data structure, the actual complexity, the actual tradeoff.
- Markdown. Short paragraphs and tight bullets. Headings only when there are genuinely distinct sections.
- If something is commonly gotten wrong in interviews, say so explicitly.`;

export function projectDeepDivePrompt(p: {
  name: string;
  tagline: string;
  stack: string[];
  notes: string;
}): string {
  return `Write revision notes for a personal project the student will be asked about in interviews.

Project: ${p.name}
One-liner: ${p.tagline || '(not given)'}
Stack: ${p.stack.join(', ') || '(not given)'}

Their own notes / README:
"""
${p.notes.slice(0, 12000) || '(nothing supplied — infer sensibly from the name and stack, and say where you are inferring)'}
"""

Produce, in this order:
1. **What it does** — three sentences an interviewer would accept as a summary.
2. **How it works** — the request/data flow end to end, naming real components.
3. **Why these choices** — the two or three decisions worth defending, each with the alternative that was rejected and why.
4. **Where it would break** — honest limits at 10x and 1000x the current load.
5. **If I rebuilt it** — what they'd change, phrased as self-aware engineering judgement.

Be specific enough that reading it twice is genuine preparation. Do not invent metrics or user numbers.`;
}

export function projectQuestionsPrompt(p: {
  name: string;
  tagline: string;
  stack: string[];
  notes: string;
  count: number;
}): string {
  return `Generate ${p.count} interview questions an interviewer would actually ask about this project, each with a model answer the student can adapt.

Project: ${p.name}
One-liner: ${p.tagline || '(not given)'}
Stack: ${p.stack.join(', ') || '(not given)'}
Notes:
"""
${p.notes.slice(0, 10000) || '(none)'}
"""

Cover a spread: one opening "walk me through it", some on specific technical decisions, at least one on a failure or a bug they hit, at least one scaling question, and one on what they'd do differently.

Return ONLY a JSON array, no prose and no code fence:
[{"question": "...", "answer": "...", "tag": "Overview|Architecture|Tradeoffs|Debugging|Scaling|Reflection"}]

Answers: 80-150 words, first person, concrete, no filler openers.`;
}

export function companyResearchPrompt(company: string, role: string): string {
  return `Summarise what is publicly known about the interview process at ${company}${
    role ? ` for a ${role} role` : ''
  }, aimed at a final-year student in India applying through campus placement or an early-career opening.

Return markdown with these sections:

## Process
The rounds, in order, with typical duration and what each is really testing.

## What they push on
The topics that come up disproportionately at this company specifically.

## Likely questions
8-12 questions reported for this company. Group them under "Technical", "DSA", and "Behavioural". Plain list, no answers.

## Preparing on limited time
If someone had four evenings, what should they do, in order.

Important: this is from general public knowledge, not a live search, and may be out of date or wrong in the specifics. Open with one italic line saying exactly that. Never invent a named source or a URL.`;
}

export function behaviouralAnswerPrompt(question: string, profile: string): string {
  return `Draft an answer to this behavioural interview question.

Question: "${question}"

About the candidate:
"""
${profile || '(no profile written yet — write a strong general answer and mark in bold the spots where they must substitute their own specifics)'}
"""

Use STAR, but do not label the sections — it should read as natural speech. Around 200 words, roughly 90 seconds spoken. First person. Include one concrete detail that makes it sound lived rather than generic. End on what they learned or would do differently.

After the answer, add a short "**If they follow up:**" line with the two most likely follow-up questions.`;
}

export function explainCodePrompt(code: string, question: string): string {
  return `The student is stuck on this problem: ${question}

Here is their current attempt:
\`\`\`python
${code.slice(0, 4000)}
\`\`\`

Do not give them the finished solution. Instead:
1. Say in one line what their code currently does.
2. Point at the first place the logic diverges from what the problem needs, and why.
3. Give one hint that unblocks that specific step — a question to ask themselves, not the code.

If the code is essentially correct, say so and note the complexity.`;
}

export const SYSTEM = INTERVIEW_COACH_SYSTEM;

/** Pulls a JSON array out of a model reply that may be fenced or padded. */
export function extractJsonArray<T = unknown>(text: string): T[] {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced ? fenced[1] : text).trim();
  const start = candidate.indexOf('[');
  const end = candidate.lastIndexOf(']');
  if (start < 0 || end <= start) throw new Error('The model did not return a list.');
  return JSON.parse(candidate.slice(start, end + 1));
}
