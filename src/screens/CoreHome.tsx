import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get, set } from 'idb-keyval';
import { CORE_TOPICS, TOTAL_CORE_MINUTES, TOTAL_RAPID_FIRE } from '../data/core';
import { IconCheck, IconSettings } from '../components/Icons';

const KEY = 'ic:core-done';

function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function CoreHome() {
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void get<Record<string, boolean>>(KEY).then((v) => setDone(v ?? {}));
  }, []);

  const toggle = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    await set(KEY, next);
  };

  const completed = CORE_TOPICS.filter((t) => done[t.id]);
  const remaining = CORE_TOPICS.filter((t) => !done[t.id]);
  const minutesLeft = remaining.reduce((s, t) => s + t.estMinutes, 0);
  const pct = Math.round((completed.length / CORE_TOPICS.length) * 100);

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>Core</h1>
            <div className="sub">
              {CORE_TOPICS.length} subjects · {TOTAL_RAPID_FIRE} drill cards ·{' '}
              {formatMinutes(TOTAL_CORE_MINUTES)} total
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
              {completed.length} of {CORE_TOPICS.length} covered
            </span>
            <span className="chip accent">{formatMinutes(minutesLeft)} left</span>
          </div>
          <div className="progress">
            <div style={{ width: `${pct}%` }} />
          </div>
          <div className="card-sub" style={{ marginTop: 9 }}>
            Ordered by return per minute, not by syllabus. Work top down and stop
            when you run out of evening — you'll have covered the things most likely
            to be asked.
          </div>
        </div>

        <div className="banner info">
          Read the sections once, then drill the rapid-fire cards. The drill is the
          part that makes answers come out fluently under pressure — reading alone
          does not.
        </div>

        <div>
          <div className="section-label">Cram order</div>
          <div className="stack">
            {CORE_TOPICS.map((topic, i) => {
              const isDone = !!done[topic.id];
              return (
                <Link key={topic.id} to={`/core/${topic.id}`} className="card">
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    <span
                      style={{
                        fontSize: 19,
                        width: 28,
                        textAlign: 'center',
                        opacity: isDone ? 0.45 : 1,
                      }}
                    >
                      {topic.glyph}
                    </span>

                    <div className="grow">
                      <div className="row-between">
                        <span
                          className="card-title"
                          style={{
                            opacity: isDone ? 0.55 : 1,
                            textDecoration: isDone ? 'line-through' : 'none',
                          }}
                        >
                          {i + 1}. {topic.name}
                        </span>
                        <span className="chip">{topic.estMinutes}m</span>
                      </div>
                      <div className="card-sub">{topic.oneLiner}</div>
                      <div className="card-sub" style={{ marginTop: 6, fontSize: 12.5 }}>
                        {topic.why}
                      </div>
                      <div className="chip-row" style={{ marginTop: 9 }}>
                        <span className="chip">{topic.sections.length} sections</span>
                        <span className="chip accent">{topic.rapidFire.length} cards</span>
                        {topic.sqlPlayground && <span className="chip cyan">Live SQL</span>}
                      </div>
                    </div>

                    <button
                      className="btn btn-ghost btn-sm"
                      aria-label={isDone ? 'Mark as not covered' : 'Mark as covered'}
                      style={{
                        color: isDone ? 'var(--green)' : 'var(--text-faint)',
                        alignSelf: 'center',
                      }}
                      onClick={(e) => void toggle(topic.id, e)}
                    >
                      <IconCheck />
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
