import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get, set } from 'idb-keyval';
import { BEHAVIOURAL, BEHAVIOURAL_TAGS, type BehaviouralQuestion } from '../data/behavioural';
import { useSettings } from '../lib/store';
import { behaviouralAnswerPrompt, generate, hasKey, SYSTEM } from '../lib/ai';
import { Markdown } from '../components/Markdown';
import { Sheet } from '../components/Sheet';
import { IconCheck, IconSettings, IconSparkle } from '../components/Icons';

const KEY = 'ic:behavioural-answers';

export function Behavioural() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<BehaviouralQuestion | null>(null);
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    void get<Record<string, string>>(KEY).then((v) => setAnswers(v ?? {}));
  }, []);

  const saveAnswer = async (id: string, text: string) => {
    const next = { ...answers, [id]: text };
    setAnswers(next);
    await set(KEY, next);
  };

  const shown = filter ? BEHAVIOURAL.filter((b) => b.tag === filter) : BEHAVIOURAL;
  const written = Object.values(answers).filter((a) => a.trim()).length;

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>Behavioural</h1>
            <div className="sub">
              {written} of {BEHAVIOURAL.length} answered in your own words
            </div>
          </div>
          <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Settings">
            <IconSettings />
          </Link>
        </div>
      </div>

      <div className="page stack-lg">
        <div className="banner info">
          These are guidance, not scripts. A memorised paragraph sounds memorised —
          what actually travels is one true story per theme, told in your own words.
        </div>

        <div className="chip-row">
          <button
            className={`chip ${filter === null ? 'accent' : ''}`}
            onClick={() => setFilter(null)}
          >
            All
          </button>
          {BEHAVIOURAL_TAGS.map((t) => (
            <button
              key={t}
              className={`chip ${filter === t ? 'accent' : ''}`}
              onClick={() => setFilter(filter === t ? null : t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="stack">
          {shown.map((q) => (
            <button key={q.id} className="card" onClick={() => setOpen(q)}>
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div className="grow">
                  <div className="row" style={{ gap: 7 }}>
                    {answers[q.id]?.trim() && (
                      <span style={{ color: 'var(--green)', display: 'flex', width: 15 }}>
                        <IconCheck />
                      </span>
                    )}
                    <span className="card-title">{q.question}</span>
                  </div>
                  <div className="card-sub">{q.probing}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <QuestionSheet
        question={open}
        answer={open ? (answers[open.id] ?? '') : ''}
        onSave={saveAnswer}
        onClose={() => setOpen(null)}
      />
    </>
  );
}

function QuestionSheet({
  question,
  answer,
  onSave,
  onClose,
}: {
  question: BehaviouralQuestion | null;
  answer: string;
  onSave: (id: string, text: string) => void;
  onClose: () => void;
}) {
  const { settings } = useSettings();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(answer);
    setError(null);
  }, [answer, question?.id]);

  if (!question) return null;

  const draftWithAI = async () => {
    setBusy(true);
    setError(null);
    try {
      const text = await generate({
        key: settings.geminiKey,
        system: SYSTEM,
        prompt: behaviouralAnswerPrompt(question.question, settings.profile),
        temperature: 0.8,
      });
      setDraft(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open onClose={onClose}>
      <div className="stack-lg">
        <div>
          <span className="chip accent">{question.tag}</span>
          <h2 style={{ marginTop: 10, marginBottom: 6 }}>{question.question}</h2>
          <div className="card-sub">{question.probing}</div>
        </div>

        <div className="card">
          <div className="section-label" style={{ marginTop: 0 }}>
            How to answer
          </div>
          <Markdown>{question.guidance}</Markdown>
        </div>

        <div className="field">
          <div className="row-between">
            <label htmlFor="b-answer">Your answer</label>
            {hasKey(settings.geminiKey) && (
              <button className="btn btn-ghost btn-sm" onClick={draftWithAI} disabled={busy}>
                {busy ? <span className="spinner" /> : <IconSparkle />}
                Draft one
              </button>
            )}
          </div>
          <textarea
            id="b-answer"
            className="textarea"
            style={{ minHeight: 220 }}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write it the way you'd say it. Roughly 200 words is about 90 seconds spoken."
          />
          <span className="hint">
            {draft.trim() ? `${draft.trim().split(/\s+/).length} words` : 'Not written yet'}
          </span>
        </div>

        {error && <div className="banner error">{error}</div>}

        <button
          className="btn btn-primary btn-block"
          onClick={() => {
            onSave(question.id, draft);
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </Sheet>
  );
}
