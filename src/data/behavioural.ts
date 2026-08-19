export interface BehaviouralQuestion {
  id: string;
  question: string;
  /** Why they ask it — what is actually being assessed. */
  probing: string;
  /** Structural guidance, not a script to memorise. */
  guidance: string;
  tag: 'Opening' | 'Conflict' | 'Failure' | 'Ownership' | 'Learning' | 'Fit' | 'Closing';
}

/**
 * Deliberately guidance, not model answers.
 *
 * A memorised paragraph sounds memorised. What travels is knowing what the
 * question is really testing and having one true story ready per theme.
 */
export const BEHAVIOURAL: BehaviouralQuestion[] = [
  {
    id: 'tell-me-about-yourself',
    question: 'Tell me about yourself.',
    tag: 'Opening',
    probing:
      'Not your life story. They want a 90-second frame for the rest of the conversation, and a signal that you can be concise.',
    guidance: `Three beats, roughly 30 seconds each:

**Now.** Final-year CS, and the internship — say the company, what you actually build there, and one specific thing you own. The internship is your strongest card because it is real work, not coursework. Lead with it.

**How you got here.** One line on what pulled you toward the thing you're interviewing for. Concrete beats passionate — "I ended up owning the notifications service and liked that it had real users" says more than "I'm passionate about backend".

**Why this conversation.** One sentence on what you're looking for next and why this role fits.

Do not narrate your resume top to bottom. Do not start at school. End cleanly so they know it's their turn — trailing off invites them to think you ramble.

**Practise this one out loud more than any other.** It opens almost every interview, and being fluent for the first 90 seconds changes how the rest feels.`,
  },
  {
    id: 'balancing-internship-college',
    question: 'How do you manage a full-time internship alongside final year?',
    tag: 'Ownership',
    probing:
      'Genuinely curious, and also checking you have a system rather than running on adrenaline. This is a strength if you answer it concretely.',
    guidance: `You have a real answer here that most candidates don't — use it.

Be specific about the mechanics: what your week actually looks like, when you study, what you deliberately dropped to make room. Naming a tradeoff you chose on purpose reads as maturity. Naming none reads as luck.

Then close on the outcome — you've kept both going, and here's the evidence.

**Do not** frame it as suffering, and do not imply the internship crowded out your fundamentals. If they probe on gaps in your DSA, be straight: you've been prioritising shipping real work, and you've been closing the gap deliberately. That's a better answer than pretending.`,
  },
  {
    id: 'difficult-teammate',
    question: 'Tell me about a time you disagreed with a teammate.',
    tag: 'Conflict',
    probing:
      'Whether you can disagree without it becoming personal, and whether you can be wrong gracefully.',
    guidance: `Pick a **technical** disagreement, not an interpersonal one. Approach, tool, or design — something where both positions were defensible.

Structure:
1. The disagreement, stated fairly. Steelman their side — describe their position as they would.
2. What you did to resolve it. Data, a prototype, a small test, pulling in a third opinion.
3. The outcome, **including if you were the one who was wrong.** That version is stronger, not weaker.

Red flags to avoid: making them sound incompetent, "I just did it my way anyway", or a conflict that never actually resolved.

If your best example ends with you changing your mind, use that one.`,
  },
  {
    id: 'biggest-failure',
    question: 'Tell me about a time you failed.',
    tag: 'Failure',
    probing:
      'Self-awareness. Whether you can own something without either deflecting or over-apologising.',
    guidance: `Pick a real failure with real consequences. A missed deadline, a bug that reached users, something you under-estimated badly.

The shape:
- What happened, plainly, in one or two sentences. No throat-clearing.
- **Your** contribution to it. Not the team's, not the circumstances'.
- What you did about it once you noticed.
- The concrete change you made afterwards — a habit, a check, a process.

The last point carries the answer. Failure without a changed behaviour is just a story.

Avoid the humble-brag ("I work too hard"). Avoid anything that shows a character problem — dishonesty, blaming, walking away. Everything else is fair game and honesty lands well.`,
  },
  {
    id: 'proudest-project',
    question: 'What project are you most proud of?',
    tag: 'Ownership',
    probing:
      'What you consider good work, and whether you can explain technical decisions to someone who has never seen your code.',
    guidance: `Pick the one you can go **deepest** on, not the one that sounds most impressive. They will follow up, and depth is what you're being measured on.

Cover:
- What it does, in one sentence a non-specialist would follow.
- The hardest part, and why it was hard.
- A decision you made and the alternative you rejected.
- What you'd change now.

That last point is what separates a student answer from an engineer's. Being able to critique your own work signals you've grown past it.

Your project cards in this app are exactly this prep — drill them before the interview.`,
  },
  {
    id: 'no-experience-gap',
    question: "You haven't done much competitive programming. Is that a problem?",
    tag: 'Fit',
    probing:
      'How you handle a direct challenge about a genuine weakness. They are watching your composure more than your excuse.',
    guidance: `Do not get defensive, and do not over-apologise. Both read badly.

A straight structure that works:

**Acknowledge it plainly.** "That's fair — competitive programming isn't where I've spent my time."

**Say where you spent it instead.** Full-time internship work, shipping things people use. That is genuinely valuable and most candidates your age don't have it.

**Show the gap is closing.** Name what you're doing — patterns, consistent practice, the specific areas you've worked through. Concrete beats earnest.

**Do not** claim it's unimportant, or imply contest skills don't matter. That sounds like sour grapes. It's a different skill, you're building it, and here's the evidence.

Composure is most of the score on this one.`,
  },
  {
    id: 'learned-something-fast',
    question: 'Tell me about a time you had to learn something quickly.',
    tag: 'Learning',
    probing:
      'Your actual learning process. Whether you can get productive in unfamiliar territory without hand-holding.',
    guidance: `Your internship almost certainly gives you this one — you'll have been dropped into an unfamiliar codebase or tool.

Focus on the **method**, since that's what generalises:
- How you got oriented. Reading code, tracing a request, asking someone specific.
- What you did first to get a small win.
- How you knew you'd actually understood it rather than just made it work.

"I read the docs" is a weak answer. "I traced one request end to end and wrote down every service it touched" is a strong one.

Name the timeframe. "Two days" makes it concrete.`,
  },
  {
    id: 'why-this-company',
    question: 'Why do you want to work here?',
    tag: 'Fit',
    probing:
      'Whether you did any homework at all. A generic answer is a real negative — it says you are mass-applying.',
    guidance: `Needs a specific, checkable reason. Two or three sentences.

Good sources: the product itself and how you'd use it, the engineering problem their scale creates, a talk or blog post from their team, the specific team you're interviewing for.

**Bad answers:** "great culture", "good learning opportunity", "you're a leader in the space". These are true of every company and signal you wrote one answer for all of them.

Store a written answer per company in the Companies tab so you're never improvising this one.

If you genuinely applied because it's campus placement and you need a job — that's fine, and common. Find one real thing about them you can point at. One is enough.`,
  },
  {
    id: 'handle-pressure',
    question: 'How do you handle pressure or tight deadlines?',
    tag: 'Ownership',
    probing:
      'Whether you have a method, or just endure it. Also whether you communicate when things slip.',
    guidance: `Answer with a system, then a story.

The system: how you triage, how you decide what to cut, when you escalate. The strongest signal here is **raising a problem early** — most junior engineers hide slippage until it's too late, and interviewers know it.

Then one concrete instance, with what you cut and who you told.

Your internship-plus-final-year situation is genuinely relevant evidence. Use it, but pair it with a method — otherwise it sounds like you just absorb pressure until something breaks.`,
  },
  {
    id: 'feedback',
    question: 'Tell me about a time you received difficult feedback.',
    tag: 'Learning',
    probing:
      'Coachability. Whether you can hear criticism without becoming defensive — the single best predictor of whether a junior hire works out.',
    guidance: `Pick feedback that actually stung a bit. Feedback you agreed with instantly makes for a flat story.

The shape:
- What was said, quoted roughly as they said it. Don't soften it.
- Your honest first reaction. "I was defensive at first" is a *good* line — it makes the rest credible.
- What you did once you'd sat with it.
- The evidence it changed something.

Avoid feedback that was clearly unfair. That turns into a story about a bad manager and reveals nothing about you.`,
  },
  {
    id: 'where-in-5-years',
    question: 'Where do you see yourself in five years?',
    tag: 'Fit',
    probing:
      'Whether you have direction, and whether the role plausibly fits it. Nobody expects a precise plan.',
    guidance: `Direction, not a title.

What kind of problems you want to be good at, what depth you want to have reached, roughly what scope. "I want to be the person a team relies on for X" is a good shape.

Connect it loosely to the role — not so tightly it sounds rehearsed.

**Avoid:** naming a specific senior title (reads as ladder-climbing), saying you want to start a company (reads as short-tenure), and "I don't know" (reads as drift). Uncertainty is fine if you frame it as a direction: "I'm not sure whether that's deep backend or more toward infra, and this role would help me find out."`,
  },
  {
    id: 'questions-for-us',
    question: 'Do you have any questions for us?',
    tag: 'Closing',
    probing:
      'Real interest, and how you think about the work. Having no questions is a genuine negative.',
    guidance: `Never say no. Have three ready, and ask two.

Ones that work:
- "What does the first six months look like for someone joining this team?"
- "What's the hardest technical problem the team is working on right now?"
- "How does code review work here?"
- "What separates someone doing well in this role from someone struggling?"

Ask about **the work**, not perks. Ask something you'd genuinely want to know.

If they've already covered your questions, say so specifically — "you covered most of what I had when you described the on-call rotation, but I'm curious about..." That shows you were listening.

Do not ask about salary or leave in a technical round. That's for the HR conversation.`,
  },
];

export const BEHAVIOURAL_TAGS = Array.from(new Set(BEHAVIOURAL.map((b) => b.tag)));
