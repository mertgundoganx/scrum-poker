'use client';

import { cardValue } from '@/lib/deck';
import { TSHIRT_ORDER, formatNum, type RoundStats, type RoundView } from '@/lib/room/stats';
import type { RoundComparison } from '@/lib/room/insights';
import { plural } from '@/lib/i18n';
import { useLanguage } from '@/app/LanguageProvider';
import { IconTarget, IconEye } from '@/app/icons';
import { Pip, CardIndex, BURST, CardFace } from './cards';
import { ZH_TRACKING } from './styles';

/** The revealed round: the headline estimate as a card, how the votes fell, and the final estimate the team settles on. */
export function RoundResult({ view, stats, flipStep, roundKey, comparison, shownFinals, chosenFinal, setFinalPick, setFinalMoreRound }: {
  view: RoundView;
  stats: RoundStats;
  flipStep: number;
  /** Identifies the round on screen. */
  roundKey: string;
  /** This vote against the one before it on the same story, after a re-vote. */
  comparison: RoundComparison | null;
  /** The cards offered as the final estimate, and the one shown as picked. */
  shownFinals: string[];
  chosenFinal: string | null;
  setFinalPick: (pick: { round: string; value: string }) => void;
  setFinalMoreRound: (round: string) => void;
}) {
  const { t, locale } = useLanguage();
  const range = (r: { low: string; high: string }) => (r.low === r.high ? r.low : `${r.low} – ${r.high}`);
  const { deckType, participants, isConsensus, anonymous, voteRecord, heroValue, finalOptions, deckFinals, canRun } = view;
  return (
    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 animate-slide-up">
      {/* Hero result — the headline estimate as a card of its own, in once the cards are turned */}
      {(() => {
        if (heroValue === null) return null;
        return (
          <div className={`flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 rounded-xl py-5 px-4 border ${isConsensus
            ? 'bg-accent-50/70 dark:bg-accent-500/10 border-accent-100 dark:border-accent-500/25'
            : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800'}`}>
            <span className="relative shrink-0" style={{ '--hero-delay': `${Math.round(flipStep * Math.max(0, participants.length - 1)) + 240}ms` } as React.CSSProperties}>
              <span className={`pc pc-hero flex items-center justify-center min-w-16 h-22 px-3 rounded-[10px] font-bold tracking-tight leading-none tabular-nums ${Array.from(heroValue).length > 2 ? 'text-2xl' : 'text-4xl'} ${isConsensus ? 'pc-match' : ''}`}>
                <CardIndex card={heroValue} corner="top" />
                <CardIndex card={heroValue} corner="bottom" />
                <CardFace card={heroValue} />
              </span>
              {/* Everyone agreed: a few pips fly off the card, once */}
              {isConsensus && (
                <span aria-hidden="true" className="pc-burst absolute inset-0 pointer-events-none">
                  {BURST.map(([dx, dy, rot]) => (
                    <Pip key={`${dx}:${dy}`} className="" style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--rot': `${rot}deg` } as React.CSSProperties} />
                  ))}
                </span>
              )}
            </span>
            <span className="flex flex-col items-center sm:items-start gap-1.5 min-w-0">
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest ${ZH_TRACKING} ${isConsensus ? 'text-accent-700 dark:text-accent-400' : 'text-slate-600 dark:text-slate-300'}`}>
              {isConsensus ? (
                <><Pip className="w-2.5 h-3" />{t.consensus}</>
              ) : (
                <><IconTarget size={14} />{t.suggestedLabel}</>
              )}
            </span>
            {/* Each figure in one piece; they wrap between figures, never inside one */}
            {stats.type === 'numeric' && !isConsensus && (
              <span className="flex flex-wrap justify-center sm:justify-start gap-x-3 gap-y-0.5 text-sm text-slate-600 dark:text-slate-300 font-medium tabular-nums">
                <span className="whitespace-nowrap">{t.statAvg} {stats.avg}</span>
                <span className="whitespace-nowrap">{t.statMedian} {formatNum(stats.median)}</span>
                <span className="whitespace-nowrap">{t.statMin} {formatNum(stats.min)}</span>
                <span className="whitespace-nowrap">{t.statMax} {formatNum(stats.max)}</span>
              </span>
            )}
            {stats.type === 'freq' && stats.tshirtAvg && !isConsensus && (
              <span className="flex flex-wrap justify-center sm:justify-start gap-x-3 gap-y-0.5 text-sm text-slate-600 dark:text-slate-300 font-medium">
                <span className="whitespace-nowrap">{t.statAvg} {stats.tshirtAvg}</span>
                <span className="whitespace-nowrap">{t.statMin} {stats.tshirtMin}</span>
                <span className="whitespace-nowrap">{t.statMax} {stats.tshirtMax}</span>
              </span>
            )}
            </span>
          </div>
        );
      })()}
      {/* After a re-vote: did the discussion bring the team together? */}
      {comparison && (
        <p data-round-comparison={comparison.trend} className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
          <span className={`font-semibold ${comparison.trend === 'closer' ? 'text-emerald-700 dark:text-emerald-400' : comparison.trend === 'wider' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-700 dark:text-slate-200'}`}>
            {comparison.trend === 'closer' ? t.compareCloser : comparison.trend === 'wider' ? t.compareWider : t.compareSame}
          </span>
          <span className="whitespace-nowrap tabular-nums">{t.compareBefore}: <bdi dir="ltr" className="font-semibold">{range(comparison.before)}</bdi></span>
          <span className="whitespace-nowrap tabular-nums">{t.compareNow}: <bdi dir="ltr" className="font-semibold">{range(comparison.after)}</bdi></span>
          {comparison.changed !== null && comparison.changed > 0 && <span>{plural(t.compareChanged, comparison.changed, locale)}</span>}
        </p>
      )}
      {/* Vote distribution — identical layout for every deck type */}
      {(() => {
        const freq: Record<string, number> = {};
        Object.values(voteRecord).forEach(v => { freq[v] = (freq[v] ?? 0) + 1; });
        const total = Object.keys(voteRecord).length;
        let entries: [string, number][];
        if (stats.type === 'numeric') {
          // Numbers in order; ? and ☕ after them.
          entries = Object.entries(freq).sort((a, b) => {
            const x = cardValue(a[0]), y = cardValue(b[0]);
            return isNaN(x) ? (isNaN(y) ? 0 : 1) : isNaN(y) ? -1 : x - y;
          });
        } else if (deckType === 'tshirt') {
          entries = Object.entries(freq).sort((a, b) => (TSHIRT_ORDER[a[0]] ?? 99) - (TSHIRT_ORDER[b[0]] ?? 99));
        } else {
          entries = stats.top;
        }
        if (entries.length <= 1) return null;
        return (
          <div className="mt-4">
            <p className="eyebrow mb-2">{t.voteDistribution}</p>
            {/* A grid, so the bars start in one line whatever the widest card (a custom one is up to 4 characters) */}
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5 gap-y-1.5" dir="ltr">
              {entries.map(([val, count]) => (
                <div key={val} className="contents">
                  <span className={`min-w-10 text-sm text-end whitespace-nowrap ${val === heroValue ? 'font-bold text-accent-700 dark:text-accent-400' : 'font-semibold text-slate-600 dark:text-slate-300'}`}><CardFace card={val} /></span>
                  {/* The accent for the result's card, soft grey for the rest */}
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full transition-[width] duration-500 ${val === heroValue ? 'bg-accent-500 dark:bg-accent-400' : 'bg-slate-300 dark:bg-slate-600'}`} style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                  <span className="min-w-6 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">{count}×</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {anonymous && (
        <p className="mt-3 text-xs text-center text-slate-500 dark:text-slate-400 inline-flex w-full items-center justify-center gap-1.5">
          <IconEye size={13} />{t.anonymousNote}
        </p>
      )}
      {/* The estimate the team settles on, recorded with the round */}
      {canRun && finalOptions.length > 0 && (() => {
        return (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" role="radiogroup" aria-label={t.finalEstimate}>
            <span className="eyebrow me-1">{t.finalEstimate}</span>
            {/* The cards in deck order, left to right, in every language */}
            <span className="flex flex-wrap items-center justify-center gap-1.5" dir="ltr">
            {shownFinals.map(card => (
              <button key={card} type="button" role="radio" aria-checked={chosenFinal === card}
                onClick={() => setFinalPick({ round: roundKey, value: card })}
                className={`pc pc-play min-w-10 h-12 sm:min-w-9 sm:h-11 px-2 rounded-md text-sm font-bold ${chosenFinal === card ? 'pc-match' : ''}`}
              ><CardFace card={card} /></button>
            ))}
            </span>
            {shownFinals.length < deckFinals.length && (
              <button type="button" onClick={() => setFinalMoreRound(roundKey)}
                className="h-12 sm:h-11 px-2.5 rounded-md text-xs font-semibold border-[1.5px] border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-500 dark:hover:border-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                {t.finalMore}
              </button>
            )}
          </div>
        );
      })()}
    </div>
  );
}
