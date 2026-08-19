/** Difficulty labels match the ones you'll see on problem sites. */
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/** How well you know a problem. Drives the "what should I revise" logic. */
export type Confidence = 'unseen' | 'shaky' | 'ok' | 'solid';

export interface Problem {
  id: string;
  title: string;
  patternId: string;
  difficulty: Difficulty;
  /** One line on why this problem is worth your time. */
  hook: string;
  /** The problem statement, in markdown. */
  statement: string;
  /** Worked reasoning — how you'd *arrive* at the solution in a room. */
  approach: string;
  solution: string;
  timeComplexity: string;
  spaceComplexity: string;
  /** Starter stub shown in the editor when you attempt it yourself. */
  starter: string;
  /**
   * Python that runs after the user's code and raises on failure.
   * Keep assertions readable — the message is what they'll see.
   */
  tests: string;
  /** Traps interviewers actually probe at. */
  gotchas?: string[];
  companies?: string[];
}

export interface Pattern {
  id: string;
  name: string;
  /** Emoji used as a lightweight visual anchor in lists. */
  glyph: string;
  oneLiner: string;
  /** How to spot that this pattern applies, from the question wording alone. */
  recognise: string[];
  /** The reusable skeleton, in Python. */
  template: string;
  /** Prose notes in markdown — the "understand it" half. */
  notes: string;
  complexity: string;
}

/* --- User data (stored on device) --------------------------------------- */

export interface QACard {
  id: string;
  question: string;
  answer: string;
  /** Optional grouping inside a project, e.g. "Architecture", "Tradeoffs". */
  tag?: string;
  createdAt: number;
  /** Spaced-repetition-lite: how confident you felt last time. */
  confidence?: Confidence;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  /** e.g. "swathi-k/campus-connect" — optional, only for GitHub pulls. */
  repo?: string;
  branch?: string;
  stack: string[];
  /** Your own long-form notes, markdown, editable in-app. */
  notes: string;
  /** Opt-in: pull a design doc from the repo instead of writing notes here. */
  useSystemDesignFile: boolean;
  systemDesignPath: string;
  cards: QACard[];
  createdAt: number;
  updatedAt: number;
}

export interface ProblemProgress {
  confidence: Confidence;
  attempts: number;
  solvedAt?: number;
  /** Whatever you last had in the editor, so you never lose work. */
  draft?: string;
  starred?: boolean;
}

export interface Settings {
  githubUser: string;
  /** Optional. Stored only in this browser's IndexedDB, never transmitted
   *  anywhere except directly to Google's endpoint when you invoke it. */
  geminiKey: string;
  /** Free-form "about me" used to tailor generated behavioural answers. */
  profile: string;
}

export const DEFAULT_SETTINGS: Settings = {
  githubUser: '',
  geminiKey: '',
  profile: '',
};

export const CONFIDENCE_META: Record<Confidence, { label: string; cls: string }> = {
  unseen: { label: 'Not started', cls: '' },
  shaky: { label: 'Shaky', cls: 'hard' },
  ok: { label: 'Getting there', cls: 'medium' },
  solid: { label: 'Solid', cls: 'easy' },
};
