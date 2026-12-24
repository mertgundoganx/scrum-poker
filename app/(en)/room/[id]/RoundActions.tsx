'use client';

import { useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import type { Room } from '@/lib/store';
import { type RoundView } from '@/lib/room/stats';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCopy, IconCheck, IconArrowRight, IconCrown, IconRotate } from '@/app/icons';
import { fill, plural } from '@/lib/i18n';
import { IconSmile } from './roomIcons';
import { OUTLINE_BTN, ACTIVE_BTN } from './styles';
import { ReactionMenu } from './Reactions';
import type { RoomAction, Refusal } from './useRoomSession';

/** What moves the round on: reveal, vote again, next round, copy the result, and a reaction for the whole room. */
export function RoundActions({ room, view, countdown, chosenFinal, reactionsOn, reactPicker, setReactPicker, setShowTimerMenu, reactRef, react, startReveal, reset, roomAction, quietIfStale }: {
  room: Room;
  view: RoundView;
  countdown: number | null;
  chosenFinal: string | null;
  reactionsOn: boolean;
  reactPicker: string | null;
  setReactPicker: Dispatch<SetStateAction<string | null>>;
  setShowTimerMenu: Dispatch<SetStateAction<boolean>>;
  reactRef: RefObject<HTMLDivElement | null>;
  react: (emoji: string, targetId: string | null) => Promise<void>;
  startReveal: () => Promise<void>;
  reset: (final: string | null) => Promise<void>;
  roomAction: RoomAction;
  quietIfStale: Refusal;
}) {
  const { t, locale } = useLanguage();
  const { voters, votedCount, castCount, stats, allVoted, isConsensus, suggested, canRun } = view;
  const [resultCopied, setResultCopied] = useState(false);
  return (
    <div className="relative flex flex-wrap items-center gap-2 justify-center">
      {!room.revealed ? (
        (countdown !== null || room.locked) ? (
          <div className="flex items-center gap-3 animate-pop-in" role="status">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
              <div className="absolute inset-0 rounded-full border-2 border-t-accent-500 dark:border-t-accent-400 border-r-transparent border-b-transparent border-l-transparent animate-spin-slow" />
              {countdown !== null && <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums animate-count" key={countdown}>{countdown}</span>}
            </div>
            <span className="text-sm text-slate-500 dark:text-slate-400">{t.revealing}</span>
          </div>
        ) : !canRun ? (
          <p className="h-12 inline-flex items-center gap-2 px-4 text-sm font-medium text-slate-500 dark:text-slate-400"><IconCrown size={15} className="shrink-0 text-slate-500 dark:text-slate-400" />{t.hostRunsHint}</p>
        ) : (
          <button type="button" onClick={startReveal} disabled={castCount === 0}
            className={`min-h-12 px-8 py-3 rounded-lg font-bold text-base flex items-center gap-2 ${castCount > 0
              ? 'btn-primary text-white active:scale-[0.98]'
              : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>{t.revealVotes}</span>
            {!allVoted && votedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-xs font-bold tabular-nums">{votedCount}/{voters.length}</span>
            )}
            {allVoted && <IconArrowRight size={18} strokeWidth={2.5} className="rtl:rotate-180" />}
          </button>
        )
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {canRun ? (
              <>
                <button type="button" onClick={() => roomAction('reset', { revote: true }, 0, 'POST', undefined, quietIfStale)}
                  className={`h-11 px-4 rounded-lg font-semibold text-sm ${OUTLINE_BTN} transition-colors inline-flex items-center gap-2`}
                ><IconRotate size={16} /> {t.revoteBtn}</button>
                <button type="button" onClick={() => reset(chosenFinal)}
                  className="btn-primary h-11 px-6 rounded-lg font-semibold text-sm text-white inline-flex items-center"
                >{t.newRound}</button>
              </>
            ) : (
              <p className="h-11 inline-flex items-center gap-2 px-2 text-sm font-medium text-slate-500 dark:text-slate-400"><IconCrown size={15} className="shrink-0 text-slate-500 dark:text-slate-400" />{t.hostRunsHint}</p>
            )}
            <button
              type="button"
              onClick={() => {
                const label = room.currentItem || fill(t.historyRoundN, { n: room.history.length + 1 });
                // Use the same suggested estimate shown in the results, for every deck type.
                let value = suggested ?? '';
                if (!value && stats?.type === 'numeric') value = String(stats.avg);
                else if (!value && stats?.type === 'freq' && stats.top.length) value = stats.top[0][0];
                const txt = `${label}: ${value} (${plural(t.voteCount, castCount, locale)}${isConsensus ? ` · ${t.consensus}` : ''})`;
                navigator.clipboard?.writeText(txt).then(() => {
                  setResultCopied(true);
                  setTimeout(() => setResultCopied(false), 2000);
                }).catch(() => {});
              }}
              title={t.copyResultBtn}
              className={`h-11 px-4 max-[440px]:px-3.5 rounded-lg font-semibold text-sm transition-colors inline-flex items-center gap-2 ${resultCopied
                ? 'border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : OUTLINE_BTN
                }`}
            >{resultCopied
              ? <><IconCheck size={16} /> <span className="max-[440px]:sr-only">{t.linkCopied}</span></>
              : <><IconCopy size={16} /> <span className="max-[440px]:sr-only">{t.copyResultBtn}</span></>}</button>
          </div>
        </div>
      )}
      {/* A reaction for the whole room */}
      {reactionsOn && (
        <div onClick={e => e.stopPropagation()}>
          <button type="button" onClick={() => { setShowTimerMenu(false); setReactPicker(cur => (cur === 'room' ? null : 'room')); }}
            aria-haspopup="menu" aria-expanded={reactPicker === 'room'} aria-label={t.reactRoom} title={t.reactRoom}
            className={`w-11 h-11 rounded-lg ${OUTLINE_BTN} ${reactPicker === 'room' ? ACTIVE_BTN : ''} transition-colors inline-flex items-center justify-center`}>
            <IconSmile size={18} />
          </button>
          {/* Centred over the whole row, not hung off the button: on a phone the button may sit at the edge */}
          {reactPicker === 'room' && <ReactionMenu ref={reactRef} label={t.reactRoom} placement="bottom-full mb-2 inset-x-0 mx-auto min-[480px]:grid-cols-6" onPick={emoji => react(emoji, null)} />}
        </div>
      )}
    </div>
  );
}
