import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CORE_BY_ID } from '../data/core';
import { Markdown } from '../components/Markdown';
import { FlashcardDrill, type Flashcard } from '../components/FlashcardDrill';
import { SqlRunner } from '../components/SqlRunner';
import { IconChevronLeft } from '../components/Icons';

type Tab = 'read' | 'drill' | 'sql';

export function TopicView() {
  const { id = '' } = useParams();
  const topic = CORE_BY_ID.get(id);
  const [tab, setTab] = useState<Tab>('read');
  const [openSection, setOpenSection] = useState<string | null>(null);

  const cards = useMemo<Flashcard[]>(
    () => (topic ? topic.rapidFire.map((r) => ({ front: r.q, back: r.a })) : []),
    [topic],
  );

  if (!topic) {
    return (
      <div className="page">
        <Link to="/core" className="back">
          <IconChevronLeft /> Core
        </Link>
        <div className="empty">
          <h3>Topic not found</h3>
        </div>
      </div>
    );
  }

  const tabs: [Tab, string][] = [
    ['read', 'Read'],
    ['drill', `Drill (${cards.length})`],
  ];
  if (topic.sqlPlayground) tabs.push(['sql', 'Run SQL']);

  return (
    <>
      <div className="page-head">
        <Link to="/core" className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> Core
        </Link>
        <h1 style={{ fontSize: 24 }}>
          <span style={{ marginRight: 9 }}>{topic.glyph}</span>
          {topic.name}
        </h1>
        <div className="sub">{topic.oneLiner}</div>
        <div className="chip-row" style={{ marginTop: 10 }}>
          <span className="chip">{topic.estMinutes} min</span>
          <span className="chip accent">{cards.length} drill cards</span>
        </div>
      </div>

      <div className="page stack-lg">
        <div className="segmented">
          {tabs.map(([key, label]) => (
            <button key={key} aria-selected={tab === key} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'read' && (
          <>
            <div className="banner info">{topic.why}</div>

            {/* Sections collapse so the page is scannable rather than a wall of
                text — you can jump straight to the bit you're shaky on. */}
            <div className="stack">
              {topic.sections.map((section, i) => {
                const open = openSection === section.id;
                return (
                  <div key={section.id} className="card" style={{ padding: 0 }}>
                    <button
                      onClick={() => setOpenSection(open ? null : section.id)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <span className="card-title">
                        {i + 1}. {section.title}
                      </span>
                      <span
                        style={{
                          color: 'var(--text-faint)',
                          transform: open ? 'rotate(90deg)' : 'none',
                          transition: 'transform 0.18s',
                          display: 'flex',
                          width: 16,
                        }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M9 6l6 6-6 6" />
                        </svg>
                      </span>
                    </button>

                    {open && (
                      <div style={{ padding: '0 14px 16px' }}>
                        <Markdown>{section.body}</Markdown>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                setTab('drill');
                window.scrollTo({ top: 0 });
              }}
            >
              Read it? Drill the {cards.length} cards
            </button>
          </>
        )}

        {tab === 'drill' && <FlashcardDrill cards={cards} onExit={() => setTab('read')} />}

        {tab === 'sql' && <SqlRunner />}
      </div>
    </>
  );
}
