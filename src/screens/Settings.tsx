import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { exportAll, importAll, useSettings, wipeAll } from '../lib/store';
import { hasKey } from '../lib/ai';
import { IconChevronLeft } from '../components/Icons';
import type { Settings } from '../lib/types';

export function SettingsScreen() {
  const { settings, ready, save } = useSettings();
  const [draft, setDraft] = useState<Settings>(settings);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ready) setDraft(settings);
  }, [ready, settings]);

  const commit = async (next: Settings) => {
    setDraft(next);
    await save(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const download = async () => {
    const json = await exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-copilot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const upload = async (file: File) => {
    try {
      await importAll(await file.text());
      setMessage('Backup restored.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'That file could not be read.');
    }
  };

  return (
    <>
      <div className="page-head">
        <Link to="/" className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> Back
        </Link>
        <h1>Settings</h1>
        <div className="sub">Everything is stored on this device only.</div>
      </div>

      <div className="page stack-lg">
        <div className="field">
          <label htmlFor="s-gh">GitHub username</label>
          <input
            id="s-gh"
            className="input"
            value={draft.githubUser}
            onChange={(e) => setDraft({ ...draft, githubUser: e.target.value })}
            onBlur={() => void commit(draft)}
            placeholder="your-username"
            autoCapitalize="off"
            autoCorrect="off"
          />
          <span className="hint">
            Lets you pick projects straight from your public repos. Public reads only —
            no login, no token.
          </span>
        </div>

        <div className="divider" />

        <div className="field">
          <label htmlFor="s-key">Gemini API key (optional)</label>
          <input
            id="s-key"
            className="input"
            type="password"
            value={draft.geminiKey}
            onChange={(e) => setDraft({ ...draft, geminiKey: e.target.value })}
            onBlur={() => void commit(draft)}
            placeholder="AIza..."
            autoCapitalize="off"
            autoCorrect="off"
          />
          <span className="hint">
            Free from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            aistudio.google.com/apikey</a> — no card needed. Unlocks project deep dives,
            suggested question cards, company research and behavioural drafts. Everything
            else works without it.
          </span>
          {hasKey(draft.geminiKey) && (
            <div className="banner ok" style={{ marginTop: 4 }}>
              Key set. AI features are enabled.
            </div>
          )}
        </div>

        <div className="banner info">
          The key is kept in this browser's storage on this device, and is sent only to
          Google's API when you press one of the AI buttons. It is deliberately left out
          of backup files.
        </div>

        <div className="divider" />

        <div className="field">
          <label htmlFor="s-profile">About you</label>
          <textarea
            id="s-profile"
            className="textarea"
            style={{ minHeight: 160 }}
            value={draft.profile}
            onChange={(e) => setDraft({ ...draft, profile: e.target.value })}
            onBlur={() => void commit(draft)}
            placeholder={
              'Final year CS. Full-time intern at ___ since ___, working on ___.\n' +
              'Projects: ___.\n' +
              'Strongest at ___. Still building up ___.'
            }
          />
          <span className="hint">
            Used to tailor generated behavioural answers. The more specific this is, the
            less generic they come out.
          </span>
        </div>

        {saved && <div className="banner ok">Saved.</div>}

        <div className="divider" />

        <div className="section-label" style={{ marginTop: 0 }}>
          Your data
        </div>

        <div className="banner warn">
          There is no server and no account. If you clear your browser data or lose the
          phone, everything is gone. Export a backup occasionally.
        </div>

        <div className="row">
          <button className="btn grow" onClick={download}>
            Export backup
          </button>
          <button className="btn grow" onClick={() => fileRef.current?.click()}>
            Restore
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = '';
          }}
        />

        {message && <div className="banner info">{message}</div>}

        {confirmWipe ? (
          <div className="stack">
            <div className="banner error">
              This deletes every project, card, answer and bit of progress on this
              device. There is no undo.
            </div>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirmWipe(false)}>
                Cancel
              </button>
              <button
                className="btn btn-danger grow"
                onClick={async () => {
                  await wipeAll();
                  setConfirmWipe(false);
                  setMessage('All data cleared.');
                }}
              >
                Erase everything
              </button>
            </div>
          </div>
        ) : (
          <button className="btn btn-danger btn-block" onClick={() => setConfirmWipe(true)}>
            Erase all data
          </button>
        )}

        <div style={{ height: 12 }} />
      </div>
    </>
  );
}
