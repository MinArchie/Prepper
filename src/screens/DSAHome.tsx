import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATTERNS } from '../data/patterns';
import { PROBLEMS, problemsForPattern } from '../data/problems';
import { useProgress } from '../lib/store';
import { IconCheck, IconCode, IconSettings } from '../components/Icons';

export function DSAHome() {
  const { progress } = useProgress();
  const [query, setQuery] = useState('');

  const solved = useMemo(
    () => PROBLEMS.filter((p) => progress[p.id]?.solvedAt).length,
    [progress],
  );
  const starred = useMemo(
    () => PROBLEMS.filter((p) => progress[p.id]?.starred),
    [progress],
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return PROBLEMS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.hook.toLowerCase().includes(q) ||
        p.patternId.includes(q) ||
        (p.companies ?? []).some((c) => c.toLowerCase().includes(q)),
    );
  }, [query]);

  const pct = Math.round((solved / PROBLEMS.length) * 100);

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>DSA</h1>
            <div className="sub">
              {PATTERNS.length} patterns · {PROBLEMS.length} worked problems
            </div>
          </div>
          <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Settings">
            <IconSettings />
          </Link>
        </div>
      </div>

      <div className="page stack-lg">
        <div className="card">
          <div className="row-between" style={{ marginBottom: 9 }}>
            <span className="card-title">
              {solved} of {PROBLEMS.length} solved
            </span>
            <span className="chip accent">{pct}%</span>
          </div>
          <div className="progress">
            <div style={{ width: `${pct}%` }} />
          </div>
          <div className="card-sub" style={{ marginTop: 9 }}>
            {solved === 0
              ? 'Nothing solved yet. Start with Two Pointers — it is the gentlest entry point.'
              : solved < 8
                ? 'Good start. Aim for one pattern per evening rather than scattered problems.'
                : 'Solid coverage. Revisit anything you marked shaky before an interview.'}
          </div>
        </div>

        <Link to="/playground" className="card">
          <div className="row">
            <span style={{ color: 'var(--accent-text)', display: 'flex', width: 20 }}>
              <IconCode />
            </span>
            <div className="grow">
              <div className="card-title">Python scratchpad</div>
              <div className="card-sub">A blank interpreter. No problem attached.</div>
            </div>
          </div>
        </Link>

        <input
          className="input"
          placeholder="Search problems, patterns, or companies"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {matches ? (
          <div>
            <div className="section-label">
              {matches.length} result{matches.length === 1 ? '' : 's'}
            </div>
            <div className="stack">
              {matches.map((p) => (
                <ProblemRow key={p.id} id={p.id} title={p.title} hook={p.hook}
                  difficulty={p.difficulty} solved={!!progress[p.id]?.solvedAt} />
              ))}
              {matches.length === 0 && (
                <div className="empty">
                  <p>Nothing matched "{query}".</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {starred.length > 0 && (
              <div>
                <div className="section-label">Starred</div>
                <div className="stack">
                  {starred.map((p) => (
                    <ProblemRow key={p.id} id={p.id} title={p.title} hook={p.hook}
                      difficulty={p.difficulty} solved={!!progress[p.id]?.solvedAt} />
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="section-label">Patterns</div>
              <div className="stack">
                {PATTERNS.map((pattern) => {
                  const problems = problemsForPattern(pattern.id);
                  const done = problems.filter((p) => progress[p.id]?.solvedAt).length;
                  return (
                    <Link key={pattern.id} to={`/pattern/${pattern.id}`} className="card">
                      <div className="row">
                        <span style={{ fontSize: 19, width: 26, textAlign: 'center' }}>
                          {pattern.glyph}
                        </span>
                        <div className="grow">
                          <div className="row-between">
                            <span className="card-title">{pattern.name}</span>
                            <span className={`chip ${done === problems.length && problems.length ? 'easy' : ''}`}>
                              {done}/{problems.length}
                            </span>
                          </div>
                          <div className="card-sub">{pattern.oneLiner}</div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export function ProblemRow({
  id,
  title,
  hook,
  difficulty,
  solved,
}: {
  id: string;
  title: string;
  hook: string;
  difficulty: string;
  solved: boolean;
}) {
  return (
    <Link to={`/problem/${id}`} className="card">
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="grow">
          <div className="row" style={{ gap: 7 }}>
            {solved && (
              <span style={{ color: 'var(--green)', display: 'flex', width: 15 }}>
                <IconCheck />
              </span>
            )}
            <span className="card-title">{title}</span>
          </div>
          <div className="card-sub">{hook}</div>
        </div>
        <span className={`chip ${difficulty.toLowerCase()}`}>{difficulty}</span>
      </div>
    </Link>
  );
}
