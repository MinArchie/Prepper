import { useCallback, useEffect, useState } from 'react';
import { usePython } from '../lib/python/usePython';
import { buildSqlProgram, SQL_EXAMPLES } from '../lib/python/sql';
import { Sheet } from './Sheet';
import { IconPlay, IconStop, IconBook } from './Icons';

const KEY = 'ic:sql-draft';

/**
 * A live SQLite database, backed by CPython's sqlite3 inside Pyodide.
 * The schema is seeded fresh on every run, so nothing you do can break it.
 */
export function SqlRunner() {
  const { state, error, running, liveOutput, run, stop, warmUp } = usePython();
  const [sql, setSql] = useState(() => localStorage.getItem(KEY) ?? SQL_EXAMPLES[0].sql);
  const [output, setOutput] = useState('');
  const [showExamples, setShowExamples] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    warmUp();
  }, [warmUp]);

  useEffect(() => {
    localStorage.setItem(KEY, sql);
  }, [sql]);

  const execute = useCallback(async () => {
    setOutput('');
    setFailed(false);
    const result = await run(buildSqlProgram(sql));
    const text = result.output + (result.error ? `\n${result.error}` : '');
    setOutput(text);
    setFailed(!!result.error || /SQL error:/.test(text));
  }, [run, sql]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl/Cmd+Enter runs, the way every SQL client does it.
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void execute();
    }
  };

  const shown = running && liveOutput ? liveOutput : output;

  return (
    <div className="stack">
      <div className="banner info">
        A real SQLite database with <code>employees</code> and{' '}
        <code>departments</code>. Salaries are deliberately tied at the top so{' '}
        <code>RANK</code> and <code>DENSE_RANK</code> visibly disagree.
      </div>

      <div className="runner">
        <div className="runner-bar">
          <span className="runner-lang">SQL · SQLite</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowExamples(true)}>
            <IconBook /> Examples
          </button>
        </div>

        <textarea
          className="editor"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={onKeyDown}
          rows={Math.max(8, sql.split('\n').length + 1)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="SELECT * FROM employees;"
        />

        <div className="runner-actions">
          {running ? (
            <button className="btn btn-danger" onClick={stop}>
              <IconStop /> Stop
            </button>
          ) : (
            <button className="btn btn-primary" onClick={execute}>
              <IconPlay /> Run query
            </button>
          )}
          {state === 'loading' && !running && (
            <span className="runner-status">
              <span className="spinner" />
              Downloading the engine (one time)
            </span>
          )}
        </div>

        {shown && (
          <pre className={`console ${failed ? 'console-error' : ''}`}>{shown}</pre>
        )}
      </div>

      {state === 'failed' && error && <div className="banner error">{error}</div>}

      <div className="card">
        <div className="section-label" style={{ marginTop: 0 }}>
          Schema
        </div>
        <pre style={{ marginBottom: 0, fontSize: 12 }}>
{`departments(id, name)
employees(id, name, dept_id, salary,
          manager_id, hire_date, status)

12 employees across 4 departments.
· Arjun & Meera tie at 120000  (RANK vs DENSE_RANK)
· Divya & Karthik tie at 92000
· Priya has no manager          (self join needs LEFT)
· Farah has no department       (INNER vs LEFT join)
· Legal has no employees        (anti-join)
· Imran is 'inactive'           (WHERE vs HAVING)`}
        </pre>
      </div>

      <Sheet open={showExamples} onClose={() => setShowExamples(false)} title="Example queries">
        <div className="stack">
          {SQL_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              className="card"
              onClick={() => {
                setSql(ex.sql);
                setShowExamples(false);
              }}
            >
              <div className="card-title">{ex.label}</div>
              <div className="card-sub">{ex.hint}</div>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
