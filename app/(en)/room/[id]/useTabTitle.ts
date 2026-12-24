'use client';

import { useEffect, useRef, useState } from 'react';
import type { Room } from '@/lib/store';
import type { RoundView } from '@/lib/room/stats';
import { useLanguage } from '@/app/LanguageProvider';
import { fill } from '@/lib/i18n';

/** A tab in the background says in its title what happened meanwhile: nudged, revealed, or our turn. */
export function useTabTitle(room: Room | null, derived: RoundView | null, tabNudged: boolean, setTabNudged: (nudged: boolean) => void) {
  const { t } = useLanguage();
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    function onVisibility() {
      setTabHidden(document.hidden);
      if (!document.hidden) setTabNudged(false);
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [setTabNudged]);
  const titleRef = useRef<{ saved: string | null; wasRevealed: boolean; revealedHidden: boolean }>({ saved: null, wasRevealed: false, revealedHidden: false });
  useEffect(() => {
    const state = titleRef.current;
    // The page's own title says nothing of the room (a link preview shows it): in the
    // room, the tab is named after it.
    const restore = () => {
      if (state.saved !== null) document.title = state.saved;
      state.saved = null;
      if (room) document.title = `${room.name} — Scrum Poker Online`;
    };
    if (!room || !derived || !tabHidden) {
      restore();
      state.revealedHidden = false;
      state.wasRevealed = Boolean(room?.revealed);
      return;
    }
    if (room.revealed && !state.wasRevealed) state.revealedHidden = true;
    if (!room.revealed) state.revealedHidden = false;
    state.wasRevealed = room.revealed;
    const yourTurn = !room.revealed && !derived.isMeSpectator && !derived.myVote
      && derived.voters.length >= 2 && derived.votedCount === derived.voters.length - 1;
    const text = tabNudged ? t.tabNudged : state.revealedHidden ? t.tabRevealed : yourTurn ? t.tabYourTurn : null;
    if (text === null) { restore(); return; }
    // Not `??=`: the React Compiler can't handle it, and would skip the whole component.
    if (state.saved === null) state.saved = document.title;
    document.title = fill(text, { room: room.name });
  }, [room, derived, tabHidden, tabNudged, t]);
  // Leaving the room page: its title is the next page's business.
  useEffect(() => {
    const state = titleRef.current;
    return () => { if (state.saved !== null) document.title = state.saved; };
  }, []);
}
