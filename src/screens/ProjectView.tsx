import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { newId, useProjects, useSettings } from '../lib/store';
import { absolutiseMarkdown, fetchRepoFile, repoUrl } from '../lib/github';
import {
  extractJsonArray,
  generate,
  hasKey,
  projectDeepDivePrompt,
  projectQuestionsPrompt,
  SYSTEM,
} from '../lib/ai';
import { Markdown } from '../components/Markdown';
import { FlashcardDrill } from '../components/FlashcardDrill';
import { Sheet } from '../components/Sheet';
import {
  IconChevronLeft,
  IconGithub,
  IconPlus,
  IconRefresh,
  IconSparkle,
  IconTrash,
} from '../components/Icons';
import { PROJECT_NARRATIVE } from '../data/narrative';
import type { Project, QACard } from '../lib/types';

type Tab = 'notes' | 'cards' | 'design' | 'edit';

export function ProjectView() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { projects, ready, upsert, remove } = useProjects();
  const { settings } = useSettings();
  const [tab, setTab] = useState<Tab>('notes');

  const project = useMemo(() => projects.find((p) => p.id === id), [projects, id]);

  const patch = useCallback(
    (changes: Partial<Project>) => {
      if (!project) return;
      void upsert({ ...project, ...changes });
    },
    [project, upsert],
  );

  if (!ready) return <div className="page" style={{ paddingTop: 40 }}><span className="spinner" /></div>;

  if (!project) {
    return (
      <div className="page">
        <Link to="/projects" className="back">
          <IconChevronLeft /> Projects
        </Link>
        <div className="empty">
          <h3>Project not found</h3>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <Link to="/projects" className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> Projects
        </Link>
        <h1 style={{ fontSize: 24 }}>{project.name}</h1>
        {project.tagline && <div className="sub">{project.tagline}</div>}
        <div className="chip-row" style={{ marginTop: 10 }}>
          {project.stack.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="page stack-lg">
        <div className="segmented">
          {(
            [
              ['notes', 'Notes'],
              ['cards', `Cards${project.cards.length ? ` (${project.cards.length})` : ''}`],
              ['design', 'Design'],
              ['edit', 'Edit'],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button key={key} aria-selected={tab === key} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'notes' && (
          <NotesTab project={project} patch={patch} geminiKey={settings.geminiKey} />
        )}
        {tab === 'cards' && <CardsTab project={project} patch={patch} geminiKey={settings.geminiKey} />}
        {tab === 'design' && <DesignTab project={project} patch={patch} />}
        {tab === 'edit' && (
          <EditTab
            project={project}
            patch={patch}
            onDelete={async () => {
              await remove(project.id);
              navigate('/projects');
            }}
          />
        )}
      </div>
    </>
  );
}

/* --- Notes -------------------------------------------------------------- */

function NotesTab({
  project,
  patch,
  geminiKey,
}: {
  project: Project;
  patch: (c: Partial<Project>) => void;
  geminiKey: string;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<null | string>(null);
  const [error, setError] = useState<string | null>(null);

  const pullReadme = async () => {
    if (!project.repo) return;
    setBusy('Pulling README');
    setError(null);
    try {
      const { content, branch } = await fetchRepoFile(project.repo, 'README.md', project.branch);
      patch({ notes: absolutiseMarkdown(content, project.repo, branch), branch });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
    } finally {
      setBusy(null);
    }
  };

  const deepDive = async () => {
    setBusy('Writing revision notes');
    setError(null);
    try {
      const text = await generate({
        key: geminiKey,
        system: SYSTEM,
        prompt: projectDeepDivePrompt(project),
      });
      patch({ notes: `${text}\n\n---\n\n${project.notes}`.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button className="btn btn-sm" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Preview' : 'Edit'}
        </button>
        {project.repo && (
          <button className="btn btn-sm" onClick={pullReadme} disabled={!!busy}>
            <IconGithub /> Pull README
          </button>
        )}
        {hasKey(geminiKey) && (
          <button className="btn btn-sm" onClick={deepDive} disabled={!!busy}>
            <IconSparkle /> Deep dive
          </button>
        )}
        {busy && (
          <span className="runner-status">
            <span className="spinner" />
            {busy}
          </span>
        )}
      </div>

      {error && <div className="banner error">{error}</div>}

      {editing ? (
        <div className="field">
          <textarea
            className="textarea mono"
            style={{ minHeight: 340 }}
            value={project.notes}
            onChange={(e) => patch({ notes: e.target.value })}
            placeholder="## What it does&#10;&#10;Markdown works here. So do ```mermaid diagrams."
          />
          <span className="hint">
            Markdown, including <code>```mermaid</code> blocks for diagrams.
          </span>
        </div>
      ) : project.notes ? (
        <Markdown>{project.notes}</Markdown>
      ) : (
        <div className="empty">
          <div className="icon">📝</div>
          <h3>No notes yet</h3>
          <p>
            Write what this project does and why you built it the way you did — the
            thing you'd want to reread on the way to an interview.
            {project.repo ? ' Or pull the README as a starting point.' : ''}
          </p>
          <button className="btn" onClick={() => setEditing(true)}>
            Start writing
          </button>
        </div>
      )}
    </>
  );
}

/* --- Q&A cards ---------------------------------------------------------- */

function CardsTab({
  project,
  patch,
  geminiKey,
}: {
  project: Project;
  patch: (c: Partial<Project>) => void;
  geminiKey: string;
}) {
  const [editingCard, setEditingCard] = useState<QACard | null>(null);
  const [studying, setStudying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = (card: QACard) => {
    const cards = [...project.cards];
    const i = cards.findIndex((c) => c.id === card.id);
    if (i >= 0) cards[i] = card;
    else cards.push(card);
    patch({ cards });
    setEditingCard(null);
  };

  const removeCard = (cardId: string) => {
    patch({ cards: project.cards.filter((c) => c.id !== cardId) });
    setEditingCard(null);
  };

  /**
   * The nine questions every project gets asked, pre-loaded as fill-in
   * scaffolds. No AI key needed — this is the offline path to a rehearsed
   * project narrative.
   */
  const addNarrative = () => {
    const existing = new Set(project.cards.map((c) => c.question));
    const cards: QACard[] = PROJECT_NARRATIVE.filter((t) => !existing.has(t.question)).map(
      (t) => ({
        id: newId(),
        question: t.question,
        answer: t.scaffold,
        tag: t.tag,
        createdAt: Date.now(),
      }),
    );
    if (cards.length) patch({ cards: [...project.cards, ...cards] });
  };

  const suggest = async () => {
    setBusy(true);
    setError(null);
    try {
      const text = await generate({
        key: geminiKey,
        system: SYSTEM,
        prompt: projectQuestionsPrompt({ ...project, count: 6 }),
        temperature: 0.75,
      });
      const parsed = extractJsonArray<{ question: string; answer: string; tag?: string }>(text);
      const cards: QACard[] = parsed
        .filter((c) => c.question && c.answer)
        .map((c) => ({
          id: newId(),
          question: c.question,
          answer: c.answer,
          tag: c.tag,
          createdAt: Date.now(),
        }));
      patch({ cards: [...project.cards, ...cards] });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
    } finally {
      setBusy(false);
    }
  };

  if (studying && project.cards.length > 0) {
    return (
      <FlashcardDrill
        cards={project.cards.map((c) => ({
          front: c.question,
          back: c.answer || '_No answer written for this one yet._',
          tag: c.tag,
        }))}
        onExit={() => setStudying(false)}
      />
    );
  }

  return (
    <>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary btn-sm"
          onClick={() =>
            setEditingCard({ id: newId(), question: '', answer: '', createdAt: Date.now() })
          }
        >
          <IconPlus /> New card
        </button>
        {project.cards.length > 0 && (
          <button className="btn btn-sm" onClick={() => setStudying(true)}>
            Drill these
          </button>
        )}
        <button className="btn btn-sm" onClick={addNarrative}>
          <IconPlus /> Narrative set
        </button>
        {hasKey(geminiKey) && (
          <button className="btn btn-sm" onClick={suggest} disabled={busy}>
            {busy ? <span className="spinner" /> : <IconSparkle />}
            Suggest 6
          </button>
        )}
      </div>

      {error && <div className="banner error">{error}</div>}

      {project.cards.length === 0 ? (
        <div className="empty">
          <div className="icon">🗂</div>
          <h3>No cards yet</h3>
          <p>
            Start with <strong>Narrative set</strong> — it loads the nine questions
            every project gets asked, each with a scaffold to fill in. Then drill
            them, because reading your own words back is what makes them come out
            fluently under pressure.
          </p>
          <button className="btn btn-primary" onClick={addNarrative}>
            Load the narrative set
          </button>
        </div>
      ) : (
        <div className="stack">
          {project.cards.map((card) => (
            <button key={card.id} className="card" onClick={() => setEditingCard(card)}>
              <div className="card-title">{card.question || '(no question yet)'}</div>
              <div className="card-sub" style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}>
                {card.answer || 'No answer written.'}
              </div>
              {card.tag && (
                <span className="chip accent" style={{ marginTop: 8 }}>
                  {card.tag}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <CardEditor
        card={editingCard}
        onClose={() => setEditingCard(null)}
        onSave={save}
        onDelete={removeCard}
        existing={project.cards.some((c) => c.id === editingCard?.id)}
      />
    </>
  );
}

function CardEditor({
  card,
  onClose,
  onSave,
  onDelete,
  existing,
}: {
  card: QACard | null;
  onClose: () => void;
  onSave: (c: QACard) => void;
  onDelete: (id: string) => void;
  existing: boolean;
}) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [tag, setTag] = useState('');

  useEffect(() => {
    setQuestion(card?.question ?? '');
    setAnswer(card?.answer ?? '');
    setTag(card?.tag ?? '');
  }, [card]);

  if (!card) return null;

  return (
    <Sheet open onClose={onClose} title={existing ? 'Edit card' : 'New card'}>
      <div className="stack-lg">
        <div className="field">
          <label htmlFor="c-q">Question</label>
          <textarea
            id="c-q"
            className="textarea"
            style={{ minHeight: 70 }}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Why did you choose PostgreSQL over MongoDB here?"
          />
        </div>

        <div className="field">
          <label htmlFor="c-a">Your answer</label>
          <textarea
            id="c-a"
            className="textarea"
            style={{ minHeight: 190 }}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write it the way you'd actually say it out loud."
          />
          <span className="hint">Markdown works, including code blocks.</span>
        </div>

        <div className="field">
          <label htmlFor="c-tag">Tag (optional)</label>
          <input
            id="c-tag"
            className="input"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Architecture"
          />
        </div>

        <div className="row">
          <button
            className="btn btn-primary grow"
            onClick={() => onSave({ ...card, question, answer, tag: tag.trim() || undefined })}
            disabled={!question.trim()}
          >
            Save
          </button>
          {existing && (
            <button className="btn btn-danger" onClick={() => onDelete(card.id)}>
              <IconTrash />
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}

/* --- System design ------------------------------------------------------ */

function DesignTab({
  project,
  patch,
}: {
  project: Project;
  patch: (c: Partial<Project>) => void;
}) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pull = useCallback(async () => {
    if (!project.repo) return;
    setLoading(true);
    setError(null);
    try {
      const { content: md, branch } = await fetchRepoFile(
        project.repo,
        project.systemDesignPath,
        project.branch,
      );
      setContent(absolutiseMarkdown(md, project.repo, branch));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
      setContent(null);
    } finally {
      setLoading(false);
    }
  }, [project.repo, project.systemDesignPath, project.branch]);

  // Auto-pull when the feature is switched on and a repo is configured.
  useEffect(() => {
    if (project.useSystemDesignFile && project.repo && content === null && !error) {
      void pull();
    }
  }, [project.useSystemDesignFile, project.repo, content, error, pull]);

  if (!project.useSystemDesignFile) {
    return (
      <>
        <div className="empty">
          <div className="icon">📐</div>
          <h3>System design doc</h3>
          <p>
            Optional. If you keep a design doc in the repo, the app can pull it and
            render it here — including <code>mermaid</code> diagrams as real visuals.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => patch({ useSystemDesignFile: true })}
            disabled={!project.repo}
          >
            Link a file from GitHub
          </button>
          {!project.repo && (
            <div className="banner warn" style={{ marginTop: 14, textAlign: 'left' }}>
              Add a GitHub repo on the Edit tab first.
            </div>
          )}
        </div>

        <div className="banner info">
          Not using a separate file? Put your architecture straight into the Notes
          tab — mermaid diagrams render there too.
        </div>
      </>
    );
  }

  return (
    <>
      <div className="field">
        <label htmlFor="d-path">File path in {project.repo}</label>
        <div className="row">
          <input
            id="d-path"
            className="input grow"
            value={project.systemDesignPath}
            onChange={(e) => patch({ systemDesignPath: e.target.value })}
            placeholder="system_design.md"
          />
          <button className="btn" onClick={pull} disabled={loading}>
            {loading ? <span className="spinner" /> : <IconRefresh />}
          </button>
        </div>
        <span className="hint">
          Also try <code>docs/architecture.md</code> or <code>DESIGN.md</code>. The repo
          must be public.
        </span>
      </div>

      <div className="row">
        <a className="btn btn-sm" href={repoUrl(project.repo!)} target="_blank" rel="noreferrer">
          <IconGithub /> Open repo
        </a>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            patch({ useSystemDesignFile: false });
            setContent(null);
            setError(null);
          }}
        >
          Unlink
        </button>
      </div>

      {error && <div className="banner error">{error}</div>}
      {loading && !content && (
        <div className="row">
          <span className="spinner" /> Fetching
        </div>
      )}
      {content && <Markdown>{content}</Markdown>}
    </>
  );
}

/* --- Edit --------------------------------------------------------------- */

function EditTab({
  project,
  patch,
  onDelete,
}: {
  project: Project;
  patch: (c: Partial<Project>) => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <div className="field">
        <label htmlFor="e-name">Name</label>
        <input
          id="e-name"
          className="input"
          value={project.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="e-tagline">One-liner</label>
        <input
          id="e-tagline"
          className="input"
          value={project.tagline}
          onChange={(e) => patch({ tagline: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="e-stack">Stack</label>
        <input
          id="e-stack"
          className="input"
          value={project.stack.join(', ')}
          onChange={(e) =>
            patch({ stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
          }
        />
        <span className="hint">Comma separated.</span>
      </div>

      <div className="field">
        <label htmlFor="e-repo">GitHub repo</label>
        <input
          id="e-repo"
          className="input"
          value={project.repo ?? ''}
          onChange={(e) => patch({ repo: e.target.value })}
          placeholder="username/repo"
        />
        <span className="hint">Optional. Only used for pulling files.</span>
      </div>

      <div className="divider" />

      {confirming ? (
        <div className="stack">
          <div className="banner warn">
            Deleting removes this project and all {project.cards.length} of its cards.
            There is no undo.
          </div>
          <div className="row">
            <button className="btn grow" onClick={() => setConfirming(false)}>
              Keep it
            </button>
            <button className="btn btn-danger grow" onClick={onDelete}>
              Delete
            </button>
          </div>
        </div>
      ) : (
        <button className="btn btn-danger btn-block" onClick={() => setConfirming(true)}>
          <IconTrash /> Delete project
        </button>
      )}
    </>
  );
}
