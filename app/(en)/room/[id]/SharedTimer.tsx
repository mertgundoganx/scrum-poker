/**
 * The room's shared timer: counting up, or down from a limit, the same on every screen.
 */

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCheck, IconChevronDown, IconTimer, IconRotate, IconPlay, IconPause } from '@/app/icons';
import { playChime } from '@/lib/sounds';
import { fill } from '@/lib/i18n';
import { onMenuKeyDown } from '@/app/useFocusTrap';
import { TIMER_LIMITS_MS } from '@/lib/limits';
import { MENU_ON, MENU_OFF, MENU_CHECK, ICON_HOVER, ICON_BTN } from './styles';

// Countdown lengths the server accepts; 0 counts up.
export const TIMER_LIMITS = [0, ...TIMER_LIMITS_MS] as const;

export const TIMER_WARN_MS = 15_000;

/** mm:ss */
export function clock(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * The shared timer: how long the story has been discussed, or a countdown.
 * It ticks in its own state (on the timer's second boundaries), so a second
 * passing renders this and not the room. The timer itself lives on the server.
 */
export function SharedTimer({ startedAt, accumMs, limitMs, clockOffset, roundKey, canRun, soundOn, menuOpen, menuRef, onToggleMenu, onPickLimit, onAction }: {
  startedAt: number | null;
  accumMs: number;
  limitMs: number | null;
  /** Server clock minus ours: the timer started at server time. */
  clockOffset: number;
  roundKey: string;
  canRun: boolean;
  soundOn: boolean;
  menuOpen: boolean;
  menuRef: React.Ref<HTMLDivElement>;
  onToggleMenu: () => void;
  onPickLimit: (ms: number) => void;
  onAction: (action: 'start' | 'stop' | 'reset') => void;
}) {
  const { t } = useLanguage();
  const [now, setNow] = useState(() => Date.now());
  const running = startedAt !== null;
  useEffect(() => {
    if (startedAt === null) return;
    let timer: ReturnType<typeof setTimeout>;
    // Wake just after the timer's next whole second: the display changes then, never in between.
    const schedule = () => {
      const elapsed = accumMs + Math.max(0, Date.now() + clockOffset - startedAt);
      timer = setTimeout(() => { setNow(Date.now()); schedule(); }, 1000 - (elapsed % 1000) + 15);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [startedAt, accumMs, clockOffset]);
  // Read on the server's clock, so a device whose clock is off shows the same time as everyone else.
  const elapsedMs = Math.max(0, accumMs + (startedAt !== null ? Math.max(0, now + clockOffset - startedAt) : 0));
  const seconds = Math.floor(elapsedMs / 1000);
  // Counting down: what's left (it stays at 0 until someone stops or resets it; it never reveals).
  const leftMs = limitMs ? Math.max(0, limitMs - elapsedMs) : null;
  const timeUp = leftMs === 0;

  // One soft chime when the countdown runs out: only after seeing it run (not
  // when joining late), and once per round and start, even across reconnects.
  const chimeRef = useRef<{ armed: string | null; rung: string | null }>({ armed: null, rung: null });
  const chimeKey = startedAt !== null ? `${roundKey}:${startedAt}` : null;
  const ring = useEffectEvent(() => { if (soundOn) playChime(); });
  useEffect(() => {
    if (leftMs === null || !chimeKey) return;
    const chime = chimeRef.current;
    if (leftMs > 0) { chime.armed = chimeKey; return; }
    if (chime.armed === chimeKey && chime.rung !== chimeKey) {
      chime.rung = chimeKey;
      ring();
    }
  }, [leftMs, chimeKey]);

  return (
    <>
      {/* A calm pill: grey while it runs, amber near the end, red when the time is up */}
      <span className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg transition-colors ${timeUp
        ? 'bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-300'
        : leftMs !== null && leftMs <= TIMER_WARN_MS
          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300'
          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`} title={t.timerTitle}>
        {running && !timeUp
          ? <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
          : <IconTimer size={15} aria-hidden="true" />}
        <span className="sr-only">{t.timerTitle}</span>
        <span role="timer" dir="ltr" className={`font-mono text-[15px] font-semibold tabular-nums ${timeUp
          ? 'font-sans text-sm text-red-700 dark:text-red-300'
          : leftMs !== null && leftMs <= TIMER_WARN_MS
            ? 'text-amber-700 dark:text-amber-300'
            : 'text-slate-800 dark:text-slate-100'}`}>
          {timeUp ? t.timeUp : clock(leftMs !== null ? Math.ceil(leftMs / 1000) : seconds)}
        </span>
      </span>
      {canRun && (
        <>
          <button
            type="button"
            onClick={() => { setNow(Date.now()); onAction(running ? 'stop' : 'start'); }}
            aria-label={running ? t.timerStop : t.timerStart}
            title={running ? t.timerStop : t.timerStart}
            className={`${ICON_BTN} inline-flex items-center justify-center transition-colors text-slate-700 dark:text-slate-200 ${ICON_HOVER}`}
          >{running ? <IconPause size={14} fill="currentColor" /> : <IconPlay size={14} fill="currentColor" />}</button>
          {seconds > 0 && !running && (
            <button type="button" onClick={() => onAction('reset')}
              aria-label={t.timerReset} title={t.timerReset}
              className={`${ICON_BTN} inline-flex items-center justify-center text-slate-500 dark:text-slate-400 ${ICON_HOVER} transition-colors`}>
              <IconRotate size={14} />
            </button>
          )}
          {/* Count up, or count down from 1–10 minutes */}
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button type="button" onClick={onToggleMenu}
              aria-haspopup="menu" aria-expanded={menuOpen} aria-label={t.timerMode} title={t.timerMode}
              className="w-10 h-10 sm:w-6 sm:h-8 rounded-lg inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <IconChevronDown size={14} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>
            {menuOpen && (
              <div ref={menuRef} role="menu" aria-label={t.timerMode} onKeyDown={onMenuKeyDown}
                className="absolute start-0 sm:start-auto sm:end-0 top-full mt-1 z-50 w-40 glass-strong rounded-xl animate-pop-in overflow-hidden py-1">
                {TIMER_LIMITS.map(ms => {
                  const on = (limitMs ?? 0) === ms;
                  return (
                    <button key={ms} type="button" role="menuitemradio" aria-checked={on} onClick={() => onPickLimit(ms)}
                      className={`w-full h-10 sm:h-9 flex items-center gap-2 px-3 text-sm text-start transition-colors -outline-offset-2! ${on ? MENU_ON : MENU_OFF}`}>
                      <span className="flex-1">{ms === 0 ? t.timerCountUp : fill(t.timerMinutes, { n: ms / 60_000 })}</span>
                      {on && <IconCheck size={14} className={MENU_CHECK} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
