import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconSettings } from '../components/Icons';

interface Shared {
  title: string | null;
  text: string | null;
  url: string | null;
  at: number;
}

/**
 * Not built yet — this is the next section.
 *
 * The share pipe already works, though: the manifest registers the app as an
 * Android share target, and main.tsx stashes anything shared into it. Showing
 * that here proves the plumbing before the feature is written, and means
 * nothing shared in the meantime is lost.
 */
export function Calendar() {
  const [shared, setShared] = useState<Shared | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('ic:shared');
    if (raw) {
      try {
        setShared(JSON.parse(raw));
      } catch {
        /* ignore malformed */
      }
    }
  }, []);

  return (
    <>
      <div className="page-head">
        <div className="row-between">
          <div>
            <h1>Calendar</h1>
            <div className="sub">Interview tracking. Not built yet.</div>
          </div>
          <Link to="/settings" className="btn btn-ghost btn-sm" aria-label="Settings">
            <IconSettings />
          </Link>
        </div>
      </div>

      <div className="page stack-lg">
        {shared ? (
          <div className="card">
            <div className="section-label" style={{ marginTop: 0 }}>
              Received from a share
            </div>
            {shared.title && <div className="card-title">{shared.title}</div>}
            <pre style={{ marginTop: 10, fontSize: 12, whiteSpace: 'pre-wrap' }}>
              {shared.text ?? '(no text)'}
            </pre>
            <div className="card-sub" style={{ marginTop: 10 }}>
              The share target works. Once this section is built, text like this will
              be parsed into an event automatically.
            </div>
          </div>
        ) : (
          <div className="empty">
            <div className="icon">📅</div>
            <h3>Next up</h3>
            <p>
              This is where interviews, rounds and deadlines will live — including
              sharing an invite from Gmail straight into the app to create an event.
            </p>
          </div>
        )}

        <div className="card">
          <div className="section-label" style={{ marginTop: 0 }}>
            Testing the Gmail share now
          </div>
          <div className="card-sub">
            Install this app to your home screen first (Chrome menu → Add to Home
            screen). Then open any email, tap share, and pick Interview Copilot. What
            you shared will appear on this screen.
          </div>
        </div>
      </div>
    </>
  );
}
