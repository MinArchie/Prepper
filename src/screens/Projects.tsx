import { useState } from 'react';
import { Link } from 'react-router-dom';
import { emptyProject, useProjects, useSettings } from '../lib/store';
import { fetchUserRepos, normaliseRepo, type RepoSummary } from '../lib/github';
import { Sheet } from '../components/Sheet';
import { IconGithub, IconPlus, IconSettings } from '../components/Icons';
import type { Project } from '../lib/types';

export function Projects() {
  const { projects, ready, upsert } = useProjects();
  const { settings } = useSettings();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>Projects</h1>
            <div className="sub">
              Your revision notes and the questions they'll ask about each one.
            </div>
          </div>
          <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Settings">
            <IconSettings />
          </Link>
        </div>
      </div>

      <div className="page stack-lg">
        <button className="btn btn-primary btn-block" onClick={() => setAdding(true)}>
          <IconPlus /> Add a project
        </button>

        {ready && projects.length === 0 && (
          <div className="empty">
            <div className="icon">📁</div>
            <h3>Nothing here yet</h3>
            <p>
              Add the projects on your resume. For each one you get notes, an
              optional system-design doc pulled from GitHub, and your own question
              cards to drill before an interview.
            </p>
          </div>
        )}

        <div className="stack">
          {projects.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card">
              <div className="card-title">{p.name}</div>
              {p.tagline && <div className="card-sub">{p.tagline}</div>}
              <div className="chip-row" style={{ marginTop: 9 }}>
                {p.cards.length > 0 && (
                  <span className="chip accent">
                    {p.cards.length} card{p.cards.length === 1 ? '' : 's'}
                  </span>
                )}
                {p.repo && <span className="chip">{p.repo}</span>}
                {p.stack.slice(0, 3).map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <AddProjectSheet
        open={adding}
        onClose={() => setAdding(false)}
        githubUser={settings.githubUser}
        onCreate={async (p) => {
          await upsert(p);
          setAdding(false);
        }}
      />
    </>
  );
}

function AddProjectSheet({
  open,
  onClose,
  onCreate,
  githubUser,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (p: Project) => Promise<void>;
  githubUser: string;
}) {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [repo, setRepo] = useState('');
  const [stack, setStack] = useState('');

  const [repos, setRepos] = useState<RepoSummary[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setName('');
    setTagline('');
    setRepo('');
    setStack('');
    setRepos(null);
    setError(null);
  };

  const browse = async () => {
    if (!githubUser) {
      setError('Set your GitHub username in Settings first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setRepos(await fetchUserRepos(githubUser));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reach GitHub.');
    } finally {
      setLoading(false);
    }
  };

  const pick = (r: RepoSummary) => {
    setName(r.name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
    setTagline(r.description ?? '');
    setRepo(r.fullName);
    setStack([r.language, ...r.topics.slice(0, 3)].filter(Boolean).join(', '));
    setRepos(null);
  };

  const submit = async () => {
    if (!name.trim()) return;
    await onCreate({
      ...emptyProject(),
      name: name.trim(),
      tagline: tagline.trim(),
      repo: normaliseRepo(repo) ?? '',
      stack: stack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    reset();
  };

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Add a project"
    >
      <div className="stack-lg">
        {repos ? (
          <>
            <div className="row-between">
              <span className="section-label" style={{ margin: 0 }}>
                {repos.length} public repos
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => setRepos(null)}>
                Cancel
              </button>
            </div>
            <div className="stack">
              {repos.map((r) => (
                <button key={r.fullName} className="card" onClick={() => pick(r)}>
                  <div className="card-title">{r.name}</div>
                  {r.description && <div className="card-sub">{r.description}</div>}
                  {r.language && (
                    <span className="chip" style={{ marginTop: 8 }}>
                      {r.language}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button className="btn btn-block" onClick={browse} disabled={loading}>
              {loading ? <span className="spinner" /> : <IconGithub />}
              {loading ? 'Loading repos' : 'Pick from my GitHub'}
            </button>

            {error && <div className="banner error">{error}</div>}

            <div className="field">
              <label htmlFor="p-name">Name</label>
              <input
                id="p-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Campus Connect"
              />
            </div>

            <div className="field">
              <label htmlFor="p-tagline">One-liner</label>
              <input
                id="p-tagline"
                className="input"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="A study-group matcher for my college"
              />
              <span className="hint">
                How you'd open if asked "tell me about this project".
              </span>
            </div>

            <div className="field">
              <label htmlFor="p-stack">Stack</label>
              <input
                id="p-stack"
                className="input"
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="React, Node, PostgreSQL"
              />
              <span className="hint">Comma separated.</span>
            </div>

            <div className="field">
              <label htmlFor="p-repo">GitHub repo (optional)</label>
              <input
                id="p-repo"
                className="input"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="username/repo"
              />
              <span className="hint">
                Only needed if you want to pull the README or a design doc. Everything
                else works without it.
              </span>
            </div>

            <button className="btn btn-primary btn-block" onClick={submit} disabled={!name.trim()}>
              Create
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}
