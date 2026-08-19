import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

/**
 * Anything shared into the app (Gmail's share sheet, for example) arrives on
 * the query string per the manifest's share_target. Stash it before the router
 * touches the URL so the Calendar screen can pick it up.
 */
(function captureShare() {
  const params = new URLSearchParams(window.location.search);
  const text = params.get('share_text');
  const title = params.get('share_title');
  if (!text && !title) return;

  sessionStorage.setItem(
    'ic:shared',
    JSON.stringify({ title, text, url: params.get('share_url'), at: Date.now() }),
  );
  // Clear the query so a refresh doesn't re-import the same message.
  window.history.replaceState({}, '', window.location.pathname + '#/calendar');
})();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
