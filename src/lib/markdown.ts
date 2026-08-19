import { Marked } from 'marked';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import xml from 'highlight.js/lib/languages/xml';

hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('xml', xml);

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const marked = new Marked({ gfm: true, breaks: false });

marked.use({
  renderer: {
    // marked moved renderer args from positionals to a token object across
    // majors; accept either so a dependency bump can't silently break notes.
    code(this: any, tokenOrCode: any, maybeLang?: string) {
      const raw: string = typeof tokenOrCode === 'string' ? tokenOrCode : tokenOrCode.text;
      const lang: string = (
        (typeof tokenOrCode === 'string' ? maybeLang : tokenOrCode.lang) || ''
      )
        .trim()
        .split(/\s+/)[0]
        .toLowerCase();

      // Mermaid blocks are handed to the client renderer untouched; the source
      // rides along base64-encoded so sanitising the HTML can't mangle it.
      if (lang === 'mermaid') {
        const payload = btoa(unescape(encodeURIComponent(raw)));
        return `<div class="mermaid-wrap" data-mermaid="${payload}"></div>`;
      }

      const body =
        lang && hljs.getLanguage(lang)
          ? hljs.highlight(raw, { language: lang, ignoreIllegals: true }).value
          : escapeHtml(raw);

      return `<pre><code class="hljs language-${escapeHtml(lang || 'text')}">${body}</code></pre>`;
    },
  },
});

/**
 * Markdown may come straight from a public GitHub repo, so it is untrusted.
 * Sanitise, but keep the mermaid payload attribute and external links.
 */
export function renderMarkdown(md: string): string {
  const dirty = marked.parse(md ?? '', { async: false }) as string;
  const clean = DOMPurify.sanitize(dirty, {
    ADD_ATTR: ['data-mermaid', 'target', 'rel', 'align'],
    ADD_TAGS: ['details', 'summary'],
  });
  // Wide tables scroll inside their own box rather than widening the page.
  // Done on the output string so it survives marked's renderer API changing shape.
  return clean.replace(/<table>/g, '<div class="table-scroll"><table>')
              .replace(/<\/table>/g, '</table></div>');
}

/* --- Mermaid ------------------------------------------------------------
   ~2MB, so it is imported only when a diagram is actually on screen.
------------------------------------------------------------------------ */

let mermaidReady: Promise<any> | null = null;

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

async function getMermaid() {
  if (!mermaidReady) {
    mermaidReady = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        fontFamily: "'Inter', sans-serif",
        themeVariables: {
          background: cssVar('--bg-sunken', '#070810'),
          primaryColor: cssVar('--accent-soft', '#241d4d'),
          primaryTextColor: cssVar('--text', '#e8eaf2'),
          primaryBorderColor: cssVar('--accent', '#7c5cff'),
          lineColor: cssVar('--border-strong', '#333a4f'),
          secondaryColor: cssVar('--surface', '#171b28'),
          tertiaryColor: cssVar('--bg-elevated', '#12151f'),
          textColor: cssVar('--text', '#e8eaf2'),
          mainBkg: cssVar('--surface', '#171b28'),
          nodeBorder: cssVar('--accent', '#7c5cff'),
          clusterBkg: cssVar('--bg-elevated', '#12151f'),
          clusterBorder: cssVar('--border', '#242938'),
          edgeLabelBackground: cssVar('--bg-sunken', '#070810'),
        },
      });
      return mermaid;
    });
  }
  return mermaidReady;
}

/** Finds `.mermaid-wrap[data-mermaid]` inside `root` and draws each diagram. */
export async function hydrateMermaid(root: HTMLElement): Promise<void> {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>('.mermaid-wrap[data-mermaid]'),
  );
  if (!nodes.length) return;

  let mermaid: any;
  try {
    mermaid = await getMermaid();
  } catch {
    nodes.forEach((n) => {
      n.textContent = 'Diagram engine unavailable offline. Reconnect once to cache it.';
    });
    return;
  }

  await Promise.all(
    nodes.map(async (node, i) => {
      const encoded = node.getAttribute('data-mermaid');
      if (!encoded) return;
      node.removeAttribute('data-mermaid');
      const source = decodeURIComponent(escape(atob(encoded)));
      try {
        const { svg } = await mermaid.render(`mmd-${Date.now()}-${i}`, source);
        node.innerHTML = svg;
      } catch (err) {
        // A broken diagram must not blank the page — show the source so the
        // surrounding notes stay readable and the mistake is obvious.
        node.innerHTML =
          `<div class="banner warn" style="margin-bottom:8px">Diagram didn't parse — showing the source.</div>` +
          `<pre><code>${escapeHtml(source)}</code></pre>`;
      }
    }),
  );
}
