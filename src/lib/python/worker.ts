/// <reference lib="webworker" />
/**
 * Runs CPython (compiled to WebAssembly) off the main thread.
 *
 * Off-thread matters for a practice tool: a `while True` in your first attempt
 * at a sliding-window problem is *normal*, and it must not lock up the phone.
 * The UI kills and respawns this worker to stop a run.
 */

// Pinned deliberately. Pyodide's wasm and its stdlib bundle must be the same
// version, and a floating tag would silently break offline caching.
const PYODIDE_VERSION = '0.26.4';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

type InMsg = { type: 'init' } | { type: 'run'; id: string; code: string };

type OutMsg =
  | { type: 'status'; state: 'loading' | 'ready' | 'failed'; detail?: string }
  | { type: 'out'; stream: 'stdout' | 'stderr'; text: string }
  | { type: 'done'; id: string; ok: boolean; error?: string; ms: number };

const post = (m: OutMsg) => (self as DedicatedWorkerGlobalScope).postMessage(m);

let pyodide: any = null;
let booting: Promise<any> | null = null;

async function boot() {
  if (pyodide) return pyodide;
  if (booting) return booting;

  booting = (async () => {
    post({ type: 'status', state: 'loading' });
    // Vite must not try to resolve a CDN URL at build time.
    const mod = await import(/* @vite-ignore */ `${INDEX_URL}pyodide.mjs`);
    const py = await mod.loadPyodide({ indexURL: INDEX_URL });

    py.setStdout({ batched: (text: string) => post({ type: 'out', stream: 'stdout', text }) });
    py.setStderr({ batched: (text: string) => post({ type: 'out', stream: 'stderr', text }) });

    // `input()` has no terminal here. Fail with a sentence that explains the
    // fix rather than an opaque OSError from deep in the stdlib.
    py.runPython(`
import builtins
def _no_input(prompt=""):
    raise RuntimeError(
        "input() isn't available here — there's no keyboard attached to the "
        "interpreter. Assign your test values to variables instead."
    )
builtins.input = _no_input
`);

    pyodide = py;
    post({ type: 'status', state: 'ready' });
    return py;
  })();

  try {
    return await booting;
  } catch (err) {
    booting = null;
    post({
      type: 'status',
      state: 'failed',
      detail:
        err instanceof Error ? err.message : 'Could not download the Python runtime.',
    });
    throw err;
  }
}

/**
 * Pyodide wraps Python errors in a JS Error whose message is the full
 * traceback, prefixed by frames from inside Pyodide itself. Those frames are
 * noise to someone learning — strip back to the user's own traceback.
 */
function cleanTraceback(raw: string): string {
  const lines = raw.split('\n');
  const start = lines.findIndex((l) => l.startsWith('Traceback (most recent call last)'));
  const kept = start >= 0 ? lines.slice(start) : lines;
  return kept
    .filter((l) => !l.includes('/lib/python3') && !l.includes('pyodide/_'))
    .join('\n')
    .trim();
}

self.onmessage = async (e: MessageEvent<InMsg>) => {
  const msg = e.data;

  if (msg.type === 'init') {
    try {
      await boot();
    } catch {
      /* status already reported */
    }
    return;
  }

  if (msg.type === 'run') {
    const started = performance.now();
    try {
      const py = await boot();
      // runPythonAsync so `await` and top-level async work like students expect.
      await py.runPythonAsync(msg.code);
      post({ type: 'done', id: msg.id, ok: true, ms: Math.round(performance.now() - started) });
    } catch (err) {
      post({
        type: 'done',
        id: msg.id,
        ok: false,
        error: cleanTraceback(err instanceof Error ? err.message : String(err)),
        ms: Math.round(performance.now() - started),
      });
    }
  }
};
