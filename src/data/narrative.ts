/**
 * The questions every project gets asked, in the order they usually come.
 *
 * Answers ship as fill-in scaffolds rather than blanks — staring at an empty
 * box is what stops people writing these at all, and a scaffold makes the
 * shape of a good answer obvious before you have the words.
 */
export interface NarrativeTemplate {
  question: string;
  tag: string;
  scaffold: string;
}

export const PROJECT_NARRATIVE: NarrativeTemplate[] = [
  {
    question: 'Walk me through this project.',
    tag: 'Overview',
    scaffold: `[The problem, in one sentence — what was broken or missing]

[What you built, in one sentence — no jargon yet]

[Your role: solo, or which part was yours]

[The outcome, concretely]

Target: 60-90 seconds. Rehearse this one out loud — it opens every project
conversation and sets whether they dig in or move on.`,
  },
  {
    question: 'Why this approach rather than the obvious alternative?',
    tag: 'Tradeoffs',
    scaffold: `[The alternative you seriously considered]

[Why you rejected it — be specific: performance, complexity, data available,
time, interpretability]

[What your choice cost you in return — every real decision has a cost]

An answer with no downside sounds rehearsed. Naming the cost is what makes it
sound like a decision rather than a default.`,
  },
  {
    question: 'What is the tech stack, and why each piece?',
    tag: 'Architecture',
    scaffold: `[Language / framework — and one real reason, not "it's popular"]

[Data store — and why this one]

[Any notable library and what it did for you]

Danger: "I used X because it's what I knew" is honest but weak on its own.
Pair it with what X was actually good at here.`,
  },
  {
    question: 'How does the core of it actually work?',
    tag: 'Architecture',
    scaffold: `[Trace one request or one input, end to end, naming each component
it passes through]

[The key mechanism, explained as if to someone smart who does not know the
domain]

If there's a model: what it takes in, what it puts out, and roughly how it
decides — one level below the buzzword.

Draw it if there's a whiteboard. A box-and-arrow sketch buys you thirty
seconds to think and makes you look organised.`,
  },
  {
    question: 'What was the hardest problem you hit, and how did you solve it?',
    tag: 'Debugging',
    scaffold: `[The symptom — what was actually going wrong]

[What you thought it was first, and why that was wrong]

[How you narrowed it down — the actual debugging steps]

[The fix, and how you confirmed it]

The wrong first hypothesis is the best part of this answer. It shows a real
process instead of a tidy story.`,
  },
  {
    question: 'What is your headline metric, and what does it actually mean?',
    tag: 'Results',
    scaffold: `[The number]

[What it measures, precisely]

[The class balance / dataset size — do you know it?]

[Why this metric and not another one]

If it's an accuracy figure, be ready for "would accuracy be misleading here?"
Have precision and recall ready, and know which one matters more for this
problem and why. Read the Core → GenAI & ML → Metrics section before this
interview.`,
  },
  {
    question: 'What would you do differently if you rebuilt it today?',
    tag: 'Reflection',
    scaffold: `[Something you'd genuinely change, technically]

[Why — what you know now that you didn't then]

This is the question that separates a student answer from an engineer's.
"Nothing" is the worst possible answer. Being able to critique your own work
signals you have grown past it.`,
  },
  {
    question: 'How would this hold up at 100x the load or data?',
    tag: 'Scaling',
    scaffold: `[What breaks first — be specific: which component, and why]

[What you'd do about it]

[What breaks after that]

You are not expected to have built for scale. You are expected to know where
your own bottleneck is. Read Core → System Design Basics first.`,
  },
  {
    question: 'The 60-second version.',
    tag: 'Overview',
    scaffold: `[Two sentences on what it is]

[One sentence on the hardest part]

[One sentence on the outcome]

For when they say "briefly" or you are running out of time. Practise this
separately — compressing on the spot is much harder than it sounds.`,
  },
];
