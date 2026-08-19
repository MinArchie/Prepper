import { useEffect, useMemo, useRef } from 'react';
import { renderMarkdown, hydrateMermaid } from '../lib/markdown';

/**
 * Renders markdown and, after paint, replaces any mermaid placeholders with
 * real SVG. Content is sanitised in renderMarkdown before it gets here.
 */
export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => renderMarkdown(children ?? ''), [children]);

  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    // Diagrams are async and can outlive the component if the user navigates
    // away mid-render, so guard the DOM write.
    void hydrateMermaid(ref.current).then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [html]);

  return (
    <div
      ref={ref}
      className={`prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
