/**
 * Everything lives in IndexedDB on the device. No server, no account.
 * `useStore` gives components a React-friendly view with optimistic writes.
 */
import { get, set, del } from 'idb-keyval';
import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  type Project,
  type ProblemProgress,
  type Settings,
} from './types';

const KEYS = {
  projects: 'ic:projects',
  progress: 'ic:progress',
  settings: 'ic:settings',
} as const;

/* --- Low-level accessors ------------------------------------------------ */

export async function loadProjects(): Promise<Project[]> {
  return (await get<Project[]>(KEYS.projects)) ?? [];
}

export async function saveProjects(projects: Project[]): Promise<void> {
  await set(KEYS.projects, projects);
  broadcast('projects');
}

export async function loadProgress(): Promise<Record<string, ProblemProgress>> {
  return (await get<Record<string, ProblemProgress>>(KEYS.progress)) ?? {};
}

export async function saveProgress(p: Record<string, ProblemProgress>): Promise<void> {
  await set(KEYS.progress, p);
  broadcast('progress');
}

export async function loadSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await get<Settings>(KEYS.settings)) ?? {}) };
}

export async function saveSettings(s: Settings): Promise<void> {
  await set(KEYS.settings, s);
  broadcast('settings');
}

export async function wipeAll(): Promise<void> {
  await Promise.all([del(KEYS.projects), del(KEYS.progress), del(KEYS.settings)]);
  broadcast('projects');
  broadcast('progress');
  broadcast('settings');
}

/* --- Change notification ------------------------------------------------
   Two screens can hold the same slice. A tiny event bus keeps them in sync
   without pulling in a state-management library for three keys.
------------------------------------------------------------------------- */

type Slice = 'projects' | 'progress' | 'settings';
const bus = new EventTarget();

function broadcast(slice: Slice) {
  bus.dispatchEvent(new CustomEvent('change', { detail: slice }));
}

function subscribe(slice: Slice, fn: () => void): () => void {
  const handler = (e: Event) => {
    if ((e as CustomEvent<Slice>).detail === slice) fn();
  };
  bus.addEventListener('change', handler);
  return () => bus.removeEventListener('change', handler);
}

/* --- Hooks -------------------------------------------------------------- */

function useSlice<T>(slice: Slice, load: () => Promise<T>, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    let alive = true;
    load().then((v) => {
      if (alive) {
        setValue(v);
        setReady(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [load]);

  useEffect(() => {
    const cancel = refresh();
    const unsub = subscribe(slice, () => void refresh());
    return () => {
      cancel();
      unsub();
    };
  }, [slice, refresh]);

  return [value, ready] as const;
}

export function useProjects() {
  const [projects, ready] = useSlice('projects', loadProjects, [] as Project[]);

  const upsert = useCallback(async (project: Project) => {
    const all = await loadProjects();
    const i = all.findIndex((p) => p.id === project.id);
    const next = { ...project, updatedAt: Date.now() };
    if (i >= 0) all[i] = next;
    else all.unshift(next);
    await saveProjects(all);
  }, []);

  const remove = useCallback(async (id: string) => {
    await saveProjects((await loadProjects()).filter((p) => p.id !== id));
  }, []);

  return { projects, ready, upsert, remove };
}

export function useProgress() {
  const [progress, ready] = useSlice(
    'progress',
    loadProgress,
    {} as Record<string, ProblemProgress>,
  );

  const update = useCallback(async (id: string, patch: Partial<ProblemProgress>) => {
    const all = await loadProgress();
    const prev: ProblemProgress = all[id] ?? { confidence: 'unseen', attempts: 0 };
    all[id] = { ...prev, ...patch };
    await saveProgress(all);
  }, []);

  return { progress, ready, update };
}

export function useSettings() {
  const [settings, ready] = useSlice('settings', loadSettings, DEFAULT_SETTINGS);
  return { settings, ready, save: saveSettings };
}

/* --- Helpers ------------------------------------------------------------ */

export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function emptyProject(): Project {
  const now = Date.now();
  return {
    id: newId(),
    name: '',
    tagline: '',
    repo: '',
    branch: 'main',
    stack: [],
    notes: '',
    useSystemDesignFile: false,
    systemDesignPath: 'system_design.md',
    cards: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** Full backup as a JSON blob — your only safety net, since there's no server. */
export async function exportAll(): Promise<string> {
  const [projects, progress, settings] = await Promise.all([
    loadProjects(),
    loadProgress(),
    loadSettings(),
  ]);
  // The API key is deliberately excluded so a backup file is safe to email
  // to yourself or drop in Drive.
  const { geminiKey: _omit, ...safeSettings } = settings;
  return JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), projects, progress, settings: safeSettings },
    null,
    2,
  );
}

export async function importAll(json: string): Promise<void> {
  const data = JSON.parse(json);
  if (!data || typeof data !== 'object') throw new Error('That file is not a Copilot backup.');
  if (Array.isArray(data.projects)) await saveProjects(data.projects);
  if (data.progress && typeof data.progress === 'object') await saveProgress(data.progress);
  if (data.settings && typeof data.settings === 'object') {
    // Never let an import clobber the key that is already on this device.
    const current = await loadSettings();
    await saveSettings({ ...current, ...data.settings, geminiKey: current.geminiKey });
  }
}
