/**
 * Emoji reactions: the menu to throw one, and the layer they rise in.
 */

import { useImperativeHandle, useRef, useState } from 'react';
import type { Participant } from '@/lib/store';
import { REACTIONS } from '@/lib/limits';
import { onMenuKeyDown } from '@/app/useFocusTrap';

// On screen at once; older ones make room.
export const MAX_REACTIONS = 6;

export const REACTION_MS = 2000;

/** A reaction rising from where it was thrown (a ref callback: it runs once, when it appears). */
export function flyUp(el: HTMLElement | null) {
  if (!el || typeof el.animate !== 'function') return;
  // Reduced motion: no flight, the emoji just shows for a moment.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate([
    { transform: 'translateY(0) scale(0.6)', opacity: 0 },
    { transform: 'translateY(-12px) scale(1.15)', opacity: 1, offset: 0.15 },
    { transform: 'translateY(-56px) scale(1)', opacity: 0 },
  ], { duration: REACTION_MS, easing: 'ease-out', fill: 'forwards' });
}

/**
 * A reaction thrown at someone: placed over their seat (found by its
 * data-participant-id next to the reaction layer), then rising. A ref
 * callback like flyUp, so it measures once, before the first paint.
 */
export function flyUpAtSeat(el: HTMLElement | null) {
  const layer = el?.parentElement;
  if (!el || !layer) return;
  const seat = layer.parentElement?.querySelector(`[data-participant-id="${CSS.escape(el.dataset.seat ?? '')}"]`);
  if (!seat) { el.hidden = true; return; } // they left meanwhile
  const box = layer.getBoundingClientRect();
  const at = seat.getBoundingClientRect();
  // Up to three side by side over the avatar.
  const slot = Number(el.dataset.slot ?? 0) - 1;
  el.style.left = `${at.left - box.left + at.width / 2 - 12 + slot * 16}px`;
  el.style.top = `${at.top - box.top + 20}px`;
  flyUp(el);
}

// A reaction as the stream sends it: at someone's seat, or (targetId null) over the table.
export interface Reaction { emoji: string; targetId: string | null; fromId: string }

export interface ShownReaction extends Reaction { id: number }

export interface ReactionLayerHandle { add: (reaction: Reaction) => void }

/**
 * The six emoji to throw, at someone or at the whole room. Three by two, so
 * it fits over a seat at every width; `placement` can make it one row (the
 * room's picker, from 480px).
 */
export function ReactionMenu({ ref, label, placement, onPick }: {
  ref: React.Ref<HTMLDivElement>; label: string; placement: string; onPick: (emoji: string) => void;
}) {
  return (
    <div ref={ref} role="menu" aria-label={label} onKeyDown={onMenuKeyDown} onClick={e => e.stopPropagation()}
      className={`absolute z-50 w-fit glass-strong rounded-xl animate-pop-in p-1 grid grid-cols-3 gap-0.5 ${placement}`}>
      {REACTIONS.map(emoji => (
        <button key={emoji} type="button" role="menuitem" onClick={() => onPick(emoji)} aria-label={emoji}
          className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg text-xl leading-none flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 -outline-offset-2!">{emoji}</button>
      ))}
    </div>
  );
}

/**
 * Reactions flying over the participants card: over a seat, or over the
 * table with the sender's name. The stream hands them over through `ref`;
 * they live in this component's state, so one renders this layer, not the room.
 */
export function ReactionLayer({ ref, participants }: {
  ref: React.Ref<ReactionLayerHandle>; participants: Record<string, Participant>;
}) {
  const [shown, setShown] = useState<ShownReaction[]>([]);
  const nextId = useRef(0);
  useImperativeHandle(ref, () => ({
    add(reaction: Reaction) {
      const id = ++nextId.current;
      setShown(prev => [...prev, { ...reaction, id }].slice(-MAX_REACTIONS));
      setTimeout(() => setShown(prev => prev.filter(x => x.id !== id)), REACTION_MS);
    },
  }), []);
  if (!shown.length) return null;
  const atTable = shown.filter(r => r.targetId === null);
  // Side by side when several reach one seat at once.
  const atSeats = shown.filter(r => r.targetId !== null).map((r, i, all) => ({
    ...r, slot: all.slice(0, i).filter(x => x.targetId === r.targetId).length % 3,
  }));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {atSeats.map(r => (
        <span key={r.id} ref={flyUpAtSeat} data-seat={r.targetId} data-slot={r.slot} className="select-none absolute text-2xl leading-none">{r.emoji}</span>
      ))}
      {atTable.length > 0 && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-4">
          {atTable.map(r => (
            <span key={r.id} ref={flyUp} className="flex flex-col items-center gap-0.5 select-none">
              <span className="text-3xl leading-none">{r.emoji}</span>
              <span dir="auto" className="max-w-24 truncate px-1.5 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">{participants[r.fromId]?.name ?? ''}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
