'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Room } from '@/lib/store';
import { cardValue } from '@/lib/deck';
import { fill } from '@/lib/i18n';
import { formatNum, roundView } from '@/lib/room/stats';
import { LogoMark } from '@/app/Logo';
import { IconArrowRight, IconTarget } from '@/app/icons';
import { BURST, CardBack, CardFace, CardIndex, Pip } from '@/app/(en)/room/[id]/cards';
// The room's playing cards (pc-*).
import '@/app/(en)/room/[id]/room.css';

export interface DemoLabels {
  roomName: string; badge: string; story: string; stories: [string, string]; you: string;
  pick: string; revealHint: string; againHint: string; voteFor: string; voteLabel: string;
  reveal: string; newRound: string; consensus: string; suggested: string;
  avg: string; median: string; min: string; max: string; distribution: string;
  cta: string; ctaHref: string;
}

const ME = 'you';
// The same people as the home page's room preview (app/RoomPreview.tsx); the text below the round names them.
const TEAM = [
  { id: 'a', name: 'Aleyna', avatar: '🦊' },
  { id: 'b', name: 'Bob', avatar: '🐻' },
  { id: 'c', name: 'Carol', avatar: '🐱' },
  { id: 'd', name: 'Damla', avatar: '' },
];
/** The first round's cards, as the text below the round reads them. */
const SPLIT: Record<string, string> = { a: '5', b: '8', c: '5', d: '3' };
const SETTINGS: Room['settings'] = { autoReveal: false, anonymous: false, hostRuns: false, closed: false, reactions: false, issueUrl: '', cardBack: 'classic' };
/** When each teammate's card lands, in ms: two have made up their mind early, two wait for ours. */
const EARLY: [string, number][] = [['a', 700], ['c', 1500]];
const AFTER_MINE: [string, number][] = [['b', 350], ['d', 800]];

/**
 * A round of planning poker to play: the visitor picks a card, the teammates
 * (simulated here, with timers) put theirs down, the reveal turns them over
 * and the result is the room's own arithmetic. The first round splits, the
 * next one agrees with the visitor, then they alternate. Nothing is sent.
 */
export function DemoRound({ labels }: { labels: DemoLabels }) {
  const [round, setRound] = useState(0);
  const [mine, setMine] = useState<string | null>(null);
  const [down, setDown] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function later(arrivals: [string, number][]) {
    for (const [id, ms] of arrivals) {
      timers.current.push(setTimeout(() => setDown(ids => (ids.includes(id) ? ids : [...ids, id])), ms));
    }
  }
  useEffect(() => {
    const pending = timers.current;
    later(EARLY);
    return () => { pending.forEach(clearTimeout); pending.length = 0; };
  }, [round]);

  function pick(card: string) {
    if (mine === null) later(AFTER_MINE);
    setMine(card === mine ? null : card);
  }
  function reveal() {
    setDown(TEAM.map(p => p.id));
    setRevealed(true);
  }
  function nextRound() {
    setMine(null); setDown([]); setRevealed(false);
    setRound(r => r + 1);
  }

  // Odd rounds agree with the visitor (a ? or a coffee gets a 5 from everyone else).
  const agreed = mine !== null && !isNaN(cardValue(mine)) ? mine : '5';
  const teamVote = (id: string) => (round % 2 === 0 ? SPLIT[id] : agreed);
  const votes: Record<string, string> = Object.fromEntries(down.map(id => [id, teamVote(id)]));
  if (mine !== null) votes[ME] = mine;
  const people = [...TEAM, { id: ME, name: labels.you, avatar: '' }];
  const room: Room = {
    id: 'DEMO', name: labels.roomName, creatorId: ME, deckType: 'fibonacci', customCards: null, maxParticipants: people.length,
    participants: Object.fromEntries(people.map(p => [p.id, p])), currentItem: labels.stories[round % 2], votes, revealed, locked: false,
    createdAt: 0, history: [], queue: [], timerStartedAt: null, timerAccumMs: 0, banned: [], settings: SETTINGS, version: round,
  };
  const { cards, votedCount, stats, heroValue, isConsensus } = roundView(room, ME);
  const distribution = stats ? cards.map(c => [c, Object.values(votes).filter(v => v === c).length] as const).filter(([, n]) => n > 0) : [];

  return (
    <div className="glass-strong rounded-xl overflow-hidden">
      <div className="px-4 sm:px-5 h-12 flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
        <LogoMark size={22} />
        <span className="font-semibold text-base text-slate-900 dark:text-white truncate">{labels.roomName}</span>
        <span className="ms-auto shrink-0 px-2 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wide border border-accent-200 bg-accent-50 text-accent-700 dark:border-accent-400/30 dark:bg-accent-500/15 dark:text-accent-300">{labels.badge}</span>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 border-s-[3px] border-s-accent-500 dark:border-s-accent-400 px-4 py-2.5">
          <p className="eyebrow text-accent-700! dark:text-accent-400!">{labels.story}</p>
          <p className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100" dir="auto">{labels.stories[round % 2]}</p>
        </div>

        {!revealed && (
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden"
              role="progressbar" aria-valuemin={0} aria-valuemax={people.length} aria-valuenow={votedCount} aria-label={labels.voteLabel}>
              <div className={`h-full rounded-full transition-[width,background-color] duration-500 ${votedCount === people.length ? 'bg-emerald-500' : 'bg-accent-500 dark:bg-accent-400'}`} style={{ width: `${(votedCount / people.length) * 100}%` }} />
            </div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">{votedCount}/{people.length}</span>
          </div>
        )}

        {/* The table: everyone's place, with their card face down until the reveal */}
        <ul className="grid grid-cols-5 gap-1.5 sm:gap-2 rounded-xl p-2 bg-slate-100/80 dark:bg-slate-950/60 ring-1 ring-inset ring-slate-200/80 dark:ring-slate-800">
          {people.map((p, seat) => {
            const vote = votes[p.id];
            return (
              <li key={p.id} style={{ '--flip-delay': `${seat * 40}ms` } as React.CSSProperties}
                className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 ring-1 ring-slate-200/80 dark:ring-slate-800 px-1 py-2.5">
                <span aria-hidden="true" className={`w-9 h-9 rounded-full border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold ${p.id === ME ? 'ring-2 ring-accent-500 dark:ring-accent-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''}`}>
                  {p.avatar || Array.from(p.name)[0]}
                </span>
                <span className={`max-w-full truncate text-[11px] min-[360px]:text-xs sm:text-sm ${p.id === ME ? 'font-semibold text-slate-900 dark:text-slate-50' : 'font-medium text-slate-700 dark:text-slate-200'}`}>{p.name}</span>
                {revealed && vote ? (
                  <span className="pc-flip" key={`up-${round}`}>
                    <span dir="ltr" className={`pc inline-flex items-center justify-center min-w-10 h-14 px-1.5 rounded-md font-bold tabular-nums text-xl ${vote === heroValue ? 'pc-match' : ''}`}>
                      <CardFace card={vote} />
                    </span>
                    <CardBack className="rounded-md" />
                  </span>
                ) : vote ? (
                  <>
                    <CardBack className="pc-deal w-10 h-14 rounded-md" />
                    <span className="sr-only">✓</span>
                  </>
                ) : (
                  <span aria-hidden="true" className="inline-flex items-center justify-center w-10 h-14 rounded-md border-[1.5px] border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 text-slate-300 dark:text-slate-700">
                    <Pip className="w-2 h-2.5" />
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* The result, said aloud once: the card to settle on, and how the votes fell */}
        <div role="status">
          {stats && heroValue !== null && (
            <div className="space-y-4 animate-slide-up">
              <div className={`flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 rounded-xl py-5 px-4 border ${isConsensus
                ? 'bg-accent-50/70 dark:bg-accent-500/10 border-accent-100 dark:border-accent-500/25'
                : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'}`}>
                <span className="relative shrink-0" style={{ '--hero-delay': '400ms' } as React.CSSProperties}>
                  <span dir="ltr" className={`pc pc-hero flex items-center justify-center min-w-16 h-22 px-3 rounded-[10px] font-bold tracking-tight leading-none tabular-nums text-4xl ${isConsensus ? 'pc-match' : ''}`}>
                    <CardIndex card={heroValue} corner="top" />
                    <CardIndex card={heroValue} corner="bottom" />
                    <CardFace card={heroValue} />
                  </span>
                  {isConsensus && (
                    <span aria-hidden="true" className="pc-burst absolute inset-0 pointer-events-none">
                      {BURST.map(([dx, dy, rot]) => (
                        <Pip key={`${dx}:${dy}`} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--rot': `${rot}deg` } as React.CSSProperties} />
                      ))}
                    </span>
                  )}
                </span>
                <span className="flex flex-col items-center sm:items-start gap-1.5 min-w-0">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest ${isConsensus ? 'text-accent-700 dark:text-accent-400' : 'text-slate-600 dark:text-slate-300'}`}>
                    {isConsensus ? <><Pip className="w-2.5 h-3" />{labels.consensus}</> : <><IconTarget size={14} />{labels.suggested}</>}
                  </span>
                  {stats.type === 'numeric' && !isConsensus && (
                    <span className="flex flex-wrap justify-center sm:justify-start gap-x-3 gap-y-0.5 text-sm text-slate-600 dark:text-slate-300 font-medium tabular-nums">
                      <span className="whitespace-nowrap">{labels.avg} {stats.avg}</span>
                      <span className="whitespace-nowrap">{labels.median} {formatNum(stats.median)}</span>
                      <span className="whitespace-nowrap">{labels.min} {formatNum(stats.min)}</span>
                      <span className="whitespace-nowrap">{labels.max} {formatNum(stats.max)}</span>
                    </span>
                  )}
                </span>
              </div>
              {distribution.length > 1 && (
                <div>
                  <p className="eyebrow mb-2">{labels.distribution}</p>
                  <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-1.5" dir="ltr">
                    {distribution.map(([card, count]) => (
                      <div key={card} className="contents">
                        <span className={`min-w-6 text-sm text-end ${card === heroValue ? 'font-bold text-accent-700 dark:text-accent-400' : 'font-semibold text-slate-600 dark:text-slate-300'}`}><CardFace card={card} /></span>
                        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className={`h-full rounded-full ${card === heroValue ? 'bg-accent-500 dark:bg-accent-400' : 'bg-slate-300 dark:bg-slate-600'}`} style={{ width: `${(count / people.length) * 100}%` }} />
                        </div>
                        <span className="min-w-6 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">{count}×</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {revealed ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={nextRound}
              className="h-11 px-5 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-500 transition-colors">
              {labels.newRound}
            </button>
            <Link href={labels.ctaHref} className="btn-primary h-11 px-5 rounded-lg text-sm font-semibold text-white inline-flex items-center gap-2">
              {labels.cta} <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        ) : (
          <>
            {/* Our hand: left to right like a ruler, in every language */}
            <div className="flex flex-wrap gap-x-1.5 gap-y-3 justify-center" role="group" aria-label={labels.pick} dir="ltr">
              {cards.map(card => (
                <button key={card} type="button" onClick={() => pick(card)} aria-pressed={mine === card} aria-label={fill(labels.voteFor, { card })}
                  className={`pc pc-play min-w-12 h-17 sm:min-w-13 sm:h-19 px-2 rounded-[9px] flex items-center justify-center font-bold tracking-tight text-xl select-none cursor-pointer ${mine === card ? 'pc-on' : ''}`}>
                  <CardIndex card={card} corner="top" />
                  <CardIndex card={card} corner="bottom" />
                  <CardFace card={card} />
                </button>
              ))}
            </div>
            <div className="flex justify-center">
              <button type="button" onClick={reveal} disabled={mine === null}
                className={`min-h-12 px-8 py-3 rounded-lg font-bold text-base flex items-center gap-2 ${mine !== null
                  ? 'btn-primary text-white active:scale-[0.98]'
                  : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'}`}>
                <span>{labels.reveal}</span>
                {mine !== null && <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-xs font-bold tabular-nums">{votedCount}/{people.length}</span>}
              </button>
            </div>
          </>
        )}
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          {revealed ? labels.againHint : mine === null ? labels.pick : labels.revealHint}
        </p>
      </div>
    </div>
  );
}
