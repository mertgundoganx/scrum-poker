'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Room } from '@/lib/store';
import type { RoundView } from '@/lib/room/stats';
import { playLastVoter, playReveal, primeAudio } from '@/lib/sounds';
import { readSetting, storeSetting } from './browser';

/** Whether this browser wants the room's sounds (remembered), as state and as a ref for callbacks made earlier. */
export function useSoundSetting() {
  const [soundOn, setSoundOn] = useState(true);
  const soundOnRef = useRef(true);
  function toggleSound() {
    primeAudio();
    setSoundOn(prev => {
      const next = !prev;
      soundOnRef.current = next;
      storeSetting('scrumPoker_sound', next ? 'on' : 'off');
      return next;
    });
  }
  // Load persisted sound preference once on mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser, after mount
    if (readSetting('scrumPoker_sound') === 'off') { setSoundOn(false); soundOnRef.current = false; }
  }, []);
  return { soundOn, soundOnRef, toggleSound };
}

/** The chimes of a round. */
export function useChimes(room: Room | null, derived: RoundView | null, soundOnRef: RefObject<boolean>) {
  const prevRevealedRef = useRef(false);
  const prevOneLeftRef = useRef(false);
  const soundInitRef = useRef(false);
  // Play chimes on key transitions: votes revealed, and when only one voter is left.
  useEffect(() => {
    if (!room || !derived) return;
    const revealed = !!room.revealed;
    const oneLeft = !revealed && derived.voters.length >= 2 && derived.votedCount === derived.voters.length - 1;
    if (!soundInitRef.current) {
      // Seed edge-detection on first snapshot so joining an already-revealed
      // (or already one-left) room doesn't fire a chime.
      soundInitRef.current = true;
      prevRevealedRef.current = revealed;
      prevOneLeftRef.current = oneLeft;
      return;
    }
    if (revealed && !prevRevealedRef.current && soundOnRef.current) playReveal();
    prevRevealedRef.current = revealed;
    if (oneLeft && !prevOneLeftRef.current && soundOnRef.current) playLastVoter();
    prevOneLeftRef.current = oneLeft;
  }, [room, derived, soundOnRef]);
}
