import { useCallback, useEffect, useRef, useState } from 'react';

export type PyState = 'idle' | 'loading' | 'ready' | 'failed';

export interface RunResult {
  ok: boolean;
  output: string;
  error?: string;
  ms: number;
}

interface Pending {
  resolve: (r: RunResult) => void;
  buffer: string[];
}

/**
 * Owns one Python worker for the lifetime of the component.
 *
 * The worker is spawned lazily on first `run` (or `warmUp`) so that merely
 * opening a notes screen doesn't pull a multi-megabyte runtime over what may
 * be mobile data.
 */
export function usePython() {
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const [state, setState] = useState<PyState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  /** Streams out while the program is still executing. */
  const [liveOutput, setLiveOutput] = useState('');

  const spawn = useCallback(() => {
    if (workerRef.current) return workerRef.current;

    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

    w.onmessage = (e: MessageEvent<any>) => {
      const msg = e.data;

      if (msg.type === 'status') {
        setState(msg.state);
        if (msg.state === 'failed') {
          setError(msg.detail ?? 'Python failed to start.');
          // Unblock anything waiting rather than hanging the Run button.
          const p = pendingRef.current;
          if (p) {
            pendingRef.current = null;
            setRunning(false);
            p.resolve({
              ok: false,
              output: p.buffer.join(''),
              error: msg.detail ?? 'Python failed to start.',
              ms: 0,
            });
          }
        }
        return;
      }

      if (msg.type === 'out') {
        const p = pendingRef.current;
        if (p) {
          p.buffer.push(msg.text);
          setLiveOutput(p.buffer.join(''));
        }
        return;
      }

      if (msg.type === 'done') {
        const p = pendingRef.current;
        pendingRef.current = null;
        setRunning(false);
        p?.resolve({
          ok: msg.ok,
          output: p.buffer.join(''),
          error: msg.error,
          ms: msg.ms,
        });
      }
    };

    w.onerror = (e) => {
      setState('failed');
      setError(e.message || 'The Python worker crashed.');
    };

    workerRef.current = w;
    return w;
  }, []);

  /** Start downloading the runtime now, so the first Run feels instant. */
  const warmUp = useCallback(() => {
    if (state !== 'idle') return;
    setState('loading');
    spawn().postMessage({ type: 'init' });
  }, [spawn, state]);

  const run = useCallback(
    (code: string): Promise<RunResult> => {
      // One program at a time; a second Run replaces the first.
      if (pendingRef.current) {
        pendingRef.current.resolve({
          ok: false,
          output: pendingRef.current.buffer.join(''),
          error: 'Superseded by a newer run.',
          ms: 0,
        });
        pendingRef.current = null;
      }

      setRunning(true);
      setError(null);
      setLiveOutput('');
      if (state === 'idle') setState('loading');

      const w = spawn();
      return new Promise<RunResult>((resolve) => {
        pendingRef.current = { resolve, buffer: [] };
        w.postMessage({ type: 'run', id: Math.random().toString(36).slice(2), code });
      });
    },
    [spawn, state],
  );

  /**
   * There is no safe way to interrupt WASM mid-loop without SharedArrayBuffer
   * (which needs cross-origin isolation headers GitHub Pages won't send), so
   * stopping means terminating the worker. The next run pays the reload cost,
   * but by then Pyodide is in the HTTP cache and it's quick.
   */
  const stop = useCallback(() => {
    const p = pendingRef.current;
    pendingRef.current = null;
    workerRef.current?.terminate();
    workerRef.current = null;
    setRunning(false);
    setState('idle');
    p?.resolve({ ok: false, output: p.buffer.join(''), error: 'Stopped.', ms: 0 });
  }, []);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  return { state, error, running, liveOutput, run, stop, warmUp };
}
