import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PROBLEMS_BY_ID } from '../data/problems';
import { PATTERN_BY_ID } from '../data/patterns';
import { useProgress } from '../lib/store';
import { Markdown } from '../components/Markdown';
import { PythonRunner } from '../components/PythonRunner';
import { CONFIDENCE_META, type Confidence } from '../lib/types';
import { IconChevronLeft, IconStar } from '../components/Icons';

type Tab = 'problem' | 'approach' | 'solution' | 'solve';

export function ProblemView() {
  const { id = '' } = useParams();
  const problem = PROBLEMS_BY_ID.get(id);
  const { progress, update } = useProgress();
  const [tab, setTab] = useState<Tab>('problem');
  const [revealed, setRevealed] = useState(false);

  const entry = progress[id];
  const [draft, setDraft] = useState<string | null>(null);

  const onTestsPassed = useCallback(() => {
    void update(id, {
      solvedAt: Date.now(),
      confidence: entry?.confidence === 'unseen' || !entry?.confidence ? 'ok' : entry.confidence,
    });
  }, [id, update, entry?.confidence]);

  if (!problem) {
    return (
      <div className="page">
        <Link to="/" className="back">
          <IconChevronLeft /> DSA
        </Link>
        <div className="empty">
          <h3>Problem not found</h3>
        </div>
      </div>
    );
  }

  const pattern = PATTERN_BY_ID.get(problem.patternId);
  const code = draft ?? entry?.draft ?? problem.starter;

  const setCode = (next: string) => {
    setDraft(next);
    void update(id, { draft: next });
  };

  return (
    <>
      <div className="page-head">
        <Link to={`/pattern/${problem.patternId}`} className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> {pattern?.name ?? 'DSA'}
        </Link>
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <h1 style={{ fontSize: 23 }}>{problem.title}</h1>
          <button
            className="btn btn-ghost btn-sm"
            aria-label="Star this problem"
            style={{ color: entry?.starred ? 'var(--amber)' : 'var(--text-faint)' }}
            onClick={() => void update(id, { starred: !entry?.starred })}
          >
            <IconStar filled={!!entry?.starred} />
          </button>
        </div>
        <div className="chip-row" style={{ marginTop: 9 }}>
          <span className={`chip ${problem.difficulty.toLowerCase()}`}>
            {problem.difficulty}
          </span>
          {entry?.solvedAt && <span className="chip easy">Solved</span>}
          {(problem.companies ?? []).slice(0, 3).map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="page stack-lg">
        <div className="segmented">
          {(
            [
              ['problem', 'Problem'],
              ['approach', 'Approach'],
              ['solution', 'Solution'],
              ['solve', 'Solve'],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button key={key} aria-selected={tab === key} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'problem' && (
          <>
            <Markdown>{problem.statement}</Markdown>
            {problem.gotchas && problem.gotchas.length > 0 && (
              <div className="card">
                <div className="section-label" style={{ marginTop: 0 }}>
                  What they will probe
                </div>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
                  {problem.gotchas.map((g, i) => (
                    <li key={i} style={{ marginBottom: 6, color: 'var(--text-muted)' }}>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {tab === 'approach' && (
          <>
            <div className="banner info">
              Read this before the code. In an interview you talk through the approach
              first — the code is the easy half.
            </div>
            <Markdown>{problem.approach}</Markdown>
          </>
        )}

        {tab === 'solution' && (
          <>
            {!revealed && !entry?.solvedAt ? (
              <div className="empty">
                <div className="icon">🙈</div>
                <h3>Try it first</h3>
                <p>
                  You'll remember far more if you struggle for ten minutes before
                  reading this. The Solve tab has a real Python interpreter.
                </p>
                <div className="row" style={{ justifyContent: 'center' }}>
                  <button className="btn" onClick={() => setTab('solve')}>
                    Go to Solve
                  </button>
                  <button className="btn btn-ghost" onClick={() => setRevealed(true)}>
                    Show anyway
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <span className="chip cyan">Time {problem.timeComplexity}</span>
                  <span className="chip cyan">Space {problem.spaceComplexity}</span>
                </div>
                <Markdown>{'```python\n' + problem.solution + '\n```'}</Markdown>
                <button
                  className="btn btn-block"
                  onClick={() => {
                    setCode(problem.solution);
                    setTab('solve');
                  }}
                >
                  Load this into the editor
                </button>
              </>
            )}
          </>
        )}

        {tab === 'solve' && (
          <>
            <PythonRunner
              value={code}
              onChange={setCode}
              tests={problem.tests}
              initial={problem.starter}
              onTestsPassed={onTestsPassed}
            />

            <div className="card">
              <div className="section-label" style={{ marginTop: 0 }}>
                How solid does this feel?
              </div>
              <div className="row" style={{ gap: 7, flexWrap: 'wrap' }}>
                {(['shaky', 'ok', 'solid'] as Confidence[]).map((c) => (
                  <button
                    key={c}
                    className={`btn btn-sm ${entry?.confidence === c ? 'btn-primary' : ''}`}
                    onClick={() => void update(id, { confidence: c })}
                  >
                    {CONFIDENCE_META[c].label}
                  </button>
                ))}
              </div>
              <div className="card-sub" style={{ marginTop: 9 }}>
                Anything marked shaky is what you revise the night before.
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
