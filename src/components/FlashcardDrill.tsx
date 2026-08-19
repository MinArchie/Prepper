import { useCallback, useMemo, useState } from 'react';
import { Markdown } from './Markdown';
import { IconRefresh } from './Icons';

export interface Flashcard {
  front: string;
  back: string;
  tag?: string;
}

/**
 * Say the answer out loud, then reveal.
 *
 * The reveal button is deliberately worded as an instruction rather than a
 * label — recalling before checking is what makes this work, and it is the
 * step people skip.
 */
export function FlashcardDrill({
  cards,
  onExit,
  label = 'card',
}: {
  cards: Flashcard[];
  onExit?: () => void;
  label?: string;
}) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  /** Indices the user marked as not-known, for a focused second pass. */
  const [missed, setMissed] = useState<Set<number>>(new Set());

  const shuffle = useCallback(() => {
    const next = cards.map((_, i) => i);
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setPos(0);
    setRevealed(false);
  }, [cards]);

  const drillMissed = useCallback(() => {
    if (missed.size === 0) return;
    setOrder(Array.from(missed));
    setPos(0);
    setRevealed(false);
    setMissed(new Set());
  }, [missed]);

  const idx = order[pos];
  const card = cards[idx];

  const advance = useCallback(() => {
    setRevealed(false);
    setPos((p) => (p + 1) % order.length);
  }, [order.length]);

  const mark = useCallback(
    (knewIt: boolean) => {
      setMissed((prev) => {
        const next = new Set(prev);
        if (knewIt) next.delete(idx);
        else next.add(idx);
        return next;
      });
      advance();
    },
    [idx, advance],
  );

  const progress = useMemo(() => ((pos + 1) / order.length) * 100, [pos, order.length]);

  if (!card) return null;

  return (
    <div className="stack-lg">
      <div className="row-between">
        <span className="chip">
          {pos + 1} of {order.length}
        </span>
        <div className="row" style={{ gap: 6 }}>
          {missed.size > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={drillMissed}>
              Redo {missed.size} missed
            </button>
          )}
          <button className="btn btn-ghost btn-sm" onClick={shuffle} aria-label="Shuffle">
            <IconRefresh />
          </button>
          {onExit && (
            <button className="btn btn-ghost btn-sm" onClick={onExit}>
              Done
            </button>
          )}
        </div>
      </div>

      <div className="progress">
        <div style={{ width: `${progress}%` }} />
      </div>

      <div className="card" style={{ padding: 18, minHeight: 130 }}>
        {card.tag && (
          <div className="section-label" style={{ marginTop: 0 }}>
            {card.tag}
          </div>
        )}
        <div style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.42 }}>{card.front}</div>
      </div>

      {revealed ? (
        <>
          <div className="card" style={{ padding: 18, borderColor: 'var(--accent)' }}>
            <Markdown>{card.back}</Markdown>
          </div>
          <div className="row">
            <button className="btn btn-danger grow" onClick={() => mark(false)}>
              Didn't know it
            </button>
            <button className="btn btn-primary grow" onClick={() => mark(true)}>
              Knew it
            </button>
          </div>
        </>
      ) : (
        <button className="btn btn-block" onClick={() => setRevealed(true)}>
          Answer out loud, then reveal
        </button>
      )}

      <button className="btn btn-ghost btn-block" onClick={advance}>
        Skip this {label}
      </button>
    </div>
  );
}
