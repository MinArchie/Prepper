import { useCallback, useEffect, useRef, useState } from 'react';
import { usePython } from '../lib/python/usePython';
import { buildTestProgram, parseTestOutput } from '../lib/python/harness';
import { IconPlay, IconStop, IconRefresh } from './Icons';

interface Props {
  value: string;
  onChange: (code: string) => void;
  /** When present, a "Run tests" button appears alongside plain Run. */
  tests?: string;
  onTestsPassed?: () => void;
  /** Reset target for the "revert" button. */
  initial?: string;
  minRows?: number;
}

/**
 * A code editor plus a console.
 *
 * Deliberately a plain textarea rather than CodeMirror: it is ~700kB lighter,
 * it works with the Android soft keyboard without fighting it, and for typing a
 * twenty-line function the difference is negligible.
 */
export function PythonRunner({
  value,
  onChange,
  tests,
  onTestsPassed,
  initial,
  minRows = 12,
}: Props) {
  const { state, error, running, liveOutput, run, stop, warmUp } = usePython();
  const [output, setOutput] = useState('');
  const [verdict, setVerdict] = useState<'none' | 'pass' | 'fail' | 'error'>('none');
  const [elapsed, setElapsed] = useState<number | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Start pulling the runtime as soon as the editor is on screen. By the time
  // they've typed a solution it is usually already cached.
  useEffect(() => {
    warmUp();
  }, [warmUp]);

  /** Tab indents instead of moving focus; Enter keeps the current indent. */
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const ta = e.currentTarget;

      if (e.key === 'Tab') {
        e.preventDefault();
        const { selectionStart: s, selectionEnd: end } = ta;
        const next = `${value.slice(0, s)}    ${value.slice(end)}`;
        onChange(next);
        requestAnimationFrame(() => ta.setSelectionRange(s + 4, s + 4));
        return;
      }

      if (e.key === 'Enter') {
        const s = ta.selectionStart;
        const lineStart = value.lastIndexOf('\n', s - 1) + 1;
        const line = value.slice(lineStart, s);
        const indent = line.match(/^[ \t]*/)?.[0] ?? '';
        // A trailing colon opens a block, so go one level deeper.
        const extra = /:\s*$/.test(line) ? '    ' : '';
        if (!indent && !extra) return; // let the browser handle it

        e.preventDefault();
        const insert = `\n${indent}${extra}`;
        const next = `${value.slice(0, s)}${insert}${value.slice(ta.selectionEnd)}`;
        onChange(next);
        const pos = s + insert.length;
        requestAnimationFrame(() => ta.setSelectionRange(pos, pos));
      }
    },
    [value, onChange],
  );

  const execute = useCallback(
    async (program: string, isTest: boolean) => {
      setOutput('');
      setVerdict('none');
      setElapsed(null);

      const result = await run(program);
      setElapsed(result.ms || null);

      if (!isTest) {
        setOutput(result.output + (result.error ? `\n${result.error}` : ''));
        setVerdict(result.error ? 'error' : 'none');
        return;
      }

      const parsed = parseTestOutput(result.output);
      setOutput(parsed.display + (result.error ? `\n\n${result.error}` : ''));

      if (result.error) {
        setVerdict('error');
      } else if (parsed.failed === 0 && parsed.passed > 0) {
        setVerdict('pass');
        onTestsPassed?.();
      } else {
        setVerdict('fail');
      }
    },
    [run, onTestsPassed],
  );

  const busyLabel =
    state === 'loading' && !running
      ? 'Downloading Python (one time, ~7MB)'
      : running
        ? 'Running'
        : null;

  const shown = running && liveOutput ? liveOutput : output;

  return (
    <div className="runner">
      <div className="runner-bar">
        <span className="runner-lang">Python 3</span>
        {initial !== undefined && initial !== value && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onChange(initial)}
            title="Revert to the starter code"
          >
            <IconRefresh /> Reset
          </button>
        )}
      </div>

      <textarea
        ref={taRef}
        className="editor"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        rows={Math.max(minRows, value.split('\n').length + 1)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        placeholder="# write your solution here"
      />

      <div className="runner-actions">
        {running ? (
          <button className="btn btn-danger" onClick={stop}>
            <IconStop /> Stop
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => execute(value, false)}>
            <IconPlay /> Run
          </button>
        )}

        {tests && (
          <button
            className="btn"
            disabled={running}
            onClick={() => execute(buildTestProgram(value, tests), true)}
          >
            Run tests
          </button>
        )}

        {busyLabel && (
          <span className="runner-status">
            <span className="spinner" />
            {busyLabel}
          </span>
        )}
        {!busyLabel && elapsed !== null && (
          <span className="runner-status">{elapsed} ms</span>
        )}
      </div>

      {state === 'failed' && error && (
        <div className="banner error" style={{ marginTop: 10 }}>
          {error} Python is downloaded once from a CDN — you need a connection for
          the very first run, after that it works offline.
        </div>
      )}

      {verdict === 'pass' && (
        <div className="banner ok" style={{ marginTop: 10 }}>
          All checks passed.
        </div>
      )}
      {verdict === 'fail' && (
        <div className="banner warn" style={{ marginTop: 10 }}>
          Some checks failed — the diff is below.
        </div>
      )}

      {(shown || verdict === 'error') && (
        <pre className={`console ${verdict === 'error' ? 'console-error' : ''}`}>
          {shown || '(no output)'}
        </pre>
      )}
    </div>
  );
}
