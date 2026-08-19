import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get, set } from 'idb-keyval';
import { newId, useSettings } from '../lib/store';
import { companyResearchPrompt, generate, hasKey, SYSTEM } from '../lib/ai';
import { Markdown } from '../components/Markdown';
import { Sheet } from '../components/Sheet';
import { IconPlus, IconSettings, IconSparkle, IconTrash } from '../components/Icons';

interface Company {
  id: string;
  name: string;
  role: string;
  /** Markdown — researched, pasted, or written by hand. */
  notes: string;
  createdAt: number;
}

const KEY = 'ic:companies';

export function Companies() {
  const { settings } = useSettings();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [open, setOpen] = useState<Company | null>(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    void get<Company[]>(KEY).then((v) => setCompanies(v ?? []));
  }, []);

  const persist = async (next: Company[]) => {
    setCompanies(next);
    await set(KEY, next);
  };

  const add = async () => {
    if (!name.trim()) return;
    const c: Company = {
      id: newId(),
      name: name.trim(),
      role: role.trim(),
      notes: '',
      createdAt: Date.now(),
    };
    await persist([c, ...companies]);
    setName('');
    setRole('');
    setAdding(false);
    setOpen(c);
  };

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>Companies</h1>
            <div className="sub">A folder per company you're interviewing with.</div>
          </div>
          <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Settings">
            <IconSettings />
          </Link>
        </div>
      </div>

      <div className="page stack-lg">
        <button className="btn btn-primary btn-block" onClick={() => setAdding(true)}>
          <IconPlus /> Add a company
        </button>

        {!hasKey(settings.geminiKey) && (
          <div className="banner warn">
            Without an API key this section is a place to paste and organise what you
            find yourself. Add a free Gemini key in Settings and it can draft the
            process breakdown and likely questions for you.
          </div>
        )}

        {companies.length === 0 ? (
          <div className="empty">
            <div className="icon">🏢</div>
            <h3>No companies yet</h3>
            <p>
              Add one per interview. Each gets its own notes — rounds, questions you
              were asked, and what to revise.
            </p>
          </div>
        ) : (
          <div className="stack">
            {companies.map((c) => (
              <button key={c.id} className="card" onClick={() => setOpen(c)}>
                <div className="card-title">{c.name}</div>
                <div className="card-sub">
                  {c.role || 'No role noted'}
                  {c.notes ? ' · notes written' : ' · empty'}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title="Add a company">
        <div className="stack-lg">
          <div className="field">
            <label htmlFor="co-name">Company</label>
            <input
              id="co-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Zoho"
            />
          </div>
          <div className="field">
            <label htmlFor="co-role">Role (optional)</label>
            <input
              id="co-role"
              className="input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Software Engineer, new grad"
            />
          </div>
          <button className="btn btn-primary btn-block" onClick={add} disabled={!name.trim()}>
            Create
          </button>
        </div>
      </Sheet>

      {open && (
        <CompanySheet
          company={open}
          geminiKey={settings.geminiKey}
          onClose={() => setOpen(null)}
          onSave={async (next) => {
            await persist(companies.map((c) => (c.id === next.id ? next : c)));
            setOpen(next);
          }}
          onDelete={async () => {
            await persist(companies.filter((c) => c.id !== open.id));
            setOpen(null);
          }}
        />
      )}
    </>
  );
}

function CompanySheet({
  company,
  geminiKey,
  onClose,
  onSave,
  onDelete,
}: {
  company: Company;
  geminiKey: string;
  onClose: () => void;
  onSave: (c: Company) => Promise<void>;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const research = async () => {
    setBusy(true);
    setError(null);
    try {
      const text = await generate({
        key: geminiKey,
        system: SYSTEM,
        prompt: companyResearchPrompt(company.name, company.role),
        temperature: 0.4,
      });
      await onSave({ ...company, notes: `${text}\n\n---\n\n${company.notes}`.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open onClose={onClose} title={company.name}>
      <div className="stack-lg">
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-sm" onClick={() => setEditing((v) => !v)}>
            {editing ? 'Preview' : 'Edit notes'}
          </button>
          {hasKey(geminiKey) && (
            <button className="btn btn-sm" onClick={research} disabled={busy}>
              {busy ? <span className="spinner" /> : <IconSparkle />}
              Research
            </button>
          )}
          <button className="btn btn-danger btn-sm" onClick={onDelete}>
            <IconTrash />
          </button>
        </div>

        {hasKey(geminiKey) && (
          <div className="banner warn">
            Generated from the model's general knowledge, not a live search. Treat
            specifics as a starting point and verify what matters.
          </div>
        )}

        {error && <div className="banner error">{error}</div>}

        {editing ? (
          <textarea
            className="textarea mono"
            style={{ minHeight: 320 }}
            value={company.notes}
            onChange={(e) => void onSave({ ...company, notes: e.target.value })}
            placeholder="Rounds, questions you were asked, what to revise. Markdown works."
          />
        ) : company.notes ? (
          <Markdown>{company.notes}</Markdown>
        ) : (
          <div className="empty">
            <p>
              Nothing here yet. Paste what you find on Glassdoor or LeetCode Discuss,
              or write down what you were asked after each round.
            </p>
            <button className="btn" onClick={() => setEditing(true)}>
              Start writing
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}
