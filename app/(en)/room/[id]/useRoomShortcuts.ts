'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import type { Room } from '@/lib/store';
import type { RoundView } from '@/lib/room/stats';
import { isTextTarget, overlayOpen } from './browser';
import { KEY_BUFFER_MS } from './shared';

// Keyboard shortcuts: type a card value to vote (digits wait a moment for
// the next one: 1 then 3 is 13), ? / c / h for ?, ☕ and ½, Escape takes the
// vote back, r reveals, n starts the next round. Never while typing, in a
// menu or dialog, or with a modifier held.
export function useRoomShortcuts({ room, derived, countdown, pendingVote, finalPick, roundKey, vote, unvote, startReveal, reset }: {
  room: Room | null;
  derived: RoundView | null;
  countdown: number | null;
  pendingVote: string | null | undefined;
  finalPick: { round: string; value: string } | null;
  roundKey: string;
  vote: (card: string) => Promise<void>;
  unvote: () => Promise<void>;
  startReveal: () => Promise<void>;
  reset: (final: string | null) => Promise<void>;
}) {
  // What's been typed so far.
  const keyBufferRef = useRef<{ text: string; timer: ReturnType<typeof setTimeout> | null }>({ text: '', timer: null });
  /** A card chosen with the keyboard (never takes the vote back, unlike clicking it again). */
  function keyVote(card: string) {
    const current = pendingVote === undefined ? derived?.myVote : (pendingVote ?? undefined);
    if (card !== current) void vote(card);
  }
  const onShortcut = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return;
    if (!room || !derived || isTextTarget(e.target) || overlayOpen()) return;
    const voting = !room.revealed && !room.locked && countdown === null && !derived.isMeSpectator;
    const key = e.key;
    const lower = key.toLowerCase();
    if (key === 'Escape') {
      const current = pendingVote === undefined ? derived.myVote : (pendingVote ?? undefined);
      if (voting && current) { e.preventDefault(); void unvote(); }
      return;
    }
    if (lower === 'r') {
      if (derived.canRun && !room.revealed && !room.locked && countdown === null && derived.votedCount > 0) { e.preventDefault(); void startReveal(); }
      return;
    }
    if (lower === 'n') {
      if (derived.canRun && room.revealed) { e.preventDefault(); void reset(finalPick?.round === roundKey ? finalPick.value : derived.heroValue); }
      return;
    }
    if (!voting) return;
    const special = key === '?' ? '?' : lower === 'c' ? '☕' : (lower === 'h' || key === '.') ? '½' : null;
    if (special) {
      if (derived.cards.includes(special)) { e.preventDefault(); keyVote(special); }
      return;
    }
    if (key.length !== 1 || key === ' ') return;
    const buffer = keyBufferRef.current;
    if (buffer.timer) clearTimeout(buffer.timer);
    buffer.timer = null;
    const startingWith = (text: string) => derived.cards.filter(c => c.toLowerCase().startsWith(text));
    // A key that can't continue what was typed starts over.
    let text = buffer.text + lower;
    if (!startingWith(text).length) text = lower;
    const candidates = startingWith(text);
    buffer.text = '';
    if (!candidates.length) return;
    e.preventDefault();
    const exact = candidates.find(c => c.toLowerCase() === text);
    if (exact && candidates.length === 1) { keyVote(exact); return; }
    buffer.text = text;
    buffer.timer = setTimeout(() => {
      buffer.text = '';
      buffer.timer = null;
      if (exact) keyVote(exact);
    }, KEY_BUFFER_MS);
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onShortcut(e);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}
