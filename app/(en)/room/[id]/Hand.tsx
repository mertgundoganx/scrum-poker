'use client';

import type { ReactNode } from 'react';
import type { Room } from '@/lib/store';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCheck } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { fill } from '@/lib/i18n';
import { CardIndex, CardFace } from './cards';

/** Our hand: the deck's cards to vote with. */
export function Hand({ room, cards, effectiveVote, countdown, vote, unvote, children }: {
  room: Room;
  cards: string[];
  effectiveVote: string | undefined;
  countdown: number | null;
  vote: (card: string) => Promise<void>;
  unvote: () => Promise<void>;
  /** Under the cards: the reference stories. */
  children?: ReactNode;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  // From lg a hand that fits one row fans out: up to 12° from end to end, the outer cards 6px lower.
  const fanHand = cards.length >= 4 && cards.length <= 13;
  const fanStep = fanHand ? Math.min(1.2, 12 / (cards.length - 1)) : 0;
  const fanDrop = fanHand ? 6 / ((cards.length - 1) / 2) ** 2 : 0;
  return (
    <div className="glass rounded-xl px-3 pt-6 pb-4 sm:px-4">
      {/* Left to right like a ruler, in Arabic too. 56–60px cards: the Scrum deck's 13 fit one row
          on desktop, where a hand of up to 13 fans out a little (turned by --fan-r, the outer ones lower by --fan-y) */}
      <div className="flex flex-wrap gap-x-1.5 gap-y-4 justify-center" role="group" aria-label={rt.vote} dir="ltr">
        {cards.map((card, i) => {
          const selected = effectiveVote === card;
          const locked = room.locked || countdown !== null;
          const k = i - (cards.length - 1) / 2;
          const fan = fanHand ? { '--fan-r': `${(k * fanStep).toFixed(2)}deg`, '--fan-y': `${(k * k * fanDrop).toFixed(2)}px` } as React.CSSProperties : undefined;
          return (
            <button key={card} type="button" onClick={() => { if (room.locked || countdown !== null) return; if (selected) { unvote(); } else { vote(card); } }}
              disabled={room.locked || countdown !== null}
              aria-pressed={selected}
              aria-label={fill(t.voteFor, { card })}
              style={fan}
              className={`pc pc-play min-w-14 h-20 sm:min-w-15 sm:h-21 px-2 rounded-[9px] flex items-center justify-center font-bold tracking-tight whitespace-nowrap select-none origin-bottom ${fanHand ? 'lg:[rotate:var(--fan-r)] lg:[transform:translateY(var(--fan-y))]' : ''} ${Array.from(card).length > 3 ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'} ${selected ? 'pc-on' : ''} ${locked ? `cursor-not-allowed ${selected ? '' : 'opacity-45'}` : 'cursor-pointer'}`}
            >
              {/* Corner indexes, as on a playing card: the value and a red pip */}
              <CardIndex card={card} corner="top" />
              <CardIndex card={card} corner="bottom" />
              <CardFace card={card} />
            </button>
          );
        })}
      </div>

      {effectiveVote && (
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 flex items-center justify-center gap-1.5" aria-live="polite">
          <IconCheck size={14} strokeWidth={3} className="text-accent-600 dark:text-accent-400" /> <span><strong className="text-slate-900 dark:text-slate-50"><CardFace card={effectiveVote} /></strong> {t.selected}</span>
        </p>
      )}
      {children}
    </div>
  );
}
