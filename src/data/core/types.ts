/** A crammable subject: read the sections, then drill the rapid-fire cards. */
export interface CoreTopic {
  id: string;
  name: string;
  glyph: string;
  oneLiner: string;
  /** Honest estimate for a first pass, in minutes. */
  estMinutes: number;
  /**
   * Cram order when time is short. 1 = do this first.
   * Ordered by (likelihood of being asked) x (how fast it is to learn).
   */
  priority: number;
  /** Why this topic earns its slot — shown on the card. */
  why: string;
  sections: CoreSection[];
  /** Short question/answer pairs for drilling. */
  rapidFire: RapidFire[];
  /** Topics with SQL get a live database attached. */
  sqlPlayground?: boolean;
}

export interface CoreSection {
  id: string;
  title: string;
  /** Markdown. Mermaid fences render as diagrams. */
  body: string;
}

export interface RapidFire {
  q: string;
  a: string;
}
