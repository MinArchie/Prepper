import { OOP } from './oop';
import { DBMS } from './dbms';
import { OS } from './os';
import { NETWORKING } from './networking';
import { PYTHON } from './python';
import { SYSTEM_DESIGN } from './systemdesign';
import { AIML } from './aiml';
import type { CoreTopic } from './types';

export type { CoreTopic, CoreSection, RapidFire } from './types';

/** Cram order: highest return per minute first. */
export const CORE_TOPICS: CoreTopic[] = [
  PYTHON,
  SYSTEM_DESIGN,
  OOP,
  DBMS,
  AIML,
  OS,
  NETWORKING,
].sort((a, b) => a.priority - b.priority);

export const CORE_BY_ID = new Map(CORE_TOPICS.map((t) => [t.id, t]));

export const TOTAL_CORE_MINUTES = CORE_TOPICS.reduce((sum, t) => sum + t.estMinutes, 0);

export const TOTAL_RAPID_FIRE = CORE_TOPICS.reduce((sum, t) => sum + t.rapidFire.length, 0);
