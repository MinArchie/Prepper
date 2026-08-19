import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PATTERN_BY_ID } from '../data/patterns';
import { problemsForPattern } from '../data/problems';
import { useProgress } from '../lib/store';
import { Markdown } from '../components/Markdown';
import { ProblemRow } from './DSAHome';
import { IconChevronLeft } from '../components/Icons';

type Tab = 'notes' | 'template' | 'problems';

export function PatternView() {
  const { id = '' } = useParams();
  const pattern = PATTERN_BY_ID.get(id);
  const { progress } = useProgress();
  const [tab, setTab] = useState<Tab>('notes');

  if (!pattern) {
    return (
      <div className="page">
        <Link to="/" className="back">
          <IconChevronLeft /> DSA
        </Link>
        <div className="empty">
          <h3>Pattern not found</h3>
        </div>
      </div>
    );
  }

  const problems = problemsForPattern(pattern.id);

  return (
    <>
      <div className="page-head">
        <Link to="/" className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> DSA
        </Link>
        <h1>
          <span style={{ marginRight: 9 }}>{pattern.glyph}</span>
          {pattern.name}
        </h1>
        <div className="sub">{pattern.oneLiner}</div>
        <div className="chip-row" style={{ marginTop: 10 }}>
          <span className="chip cyan">{pattern.complexity}</span>
          <span className="chip">{problems.length} problems</span>
        </div>
      </div>

      <div className="page stack-lg">
        <div className="segmented">
          {(
            [
              ['notes', 'Notes'],
              ['template', 'Template'],
              ['problems', `Problems`],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button key={key} aria-selected={tab === key} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'notes' && (
          <>
            <div className="card">
              <div className="section-label" style={{ marginTop: 0 }}>
                How to spot it
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
                {pattern.recognise.map((r, i) => (
                  <li key={i} style={{ marginBottom: 5, color: 'var(--text-muted)' }}>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <Markdown>{pattern.notes}</Markdown>
          </>
        )}

        {tab === 'template' && (
          <>
            <div className="banner info">
              Learn this skeleton well enough to write it from memory. Most problems
              in this pattern are small edits to it.
            </div>
            <Markdown>{'```python\n' + pattern.template + '\n```'}</Markdown>
          </>
        )}

        {tab === 'problems' && (
          <div className="stack">
            {problems.map((p) => (
              <ProblemRow
                key={p.id}
                id={p.id}
                title={p.title}
                hook={p.hook}
                difficulty={p.difficulty}
                solved={!!progress[p.id]?.solvedAt}
              />
            ))}
            {problems.length === 0 && (
              <div className="empty">
                <p>No problems in this pattern yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
