'use client';

import { useId, useState } from 'react';
import type { VelocityLabels } from '@/app/landingTypes';
import { fill, plural } from '@/lib/i18n';
import { forecast, parseVelocities, velocityStats } from '@/lib/tools/velocity';
import type { Locale } from '@/lib/translations';

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-600/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:ring-accent-400/25';
const LABEL = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200';

/** A positive number someone typed, or null (a decimal comma counts). */
function positive(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Average velocity, its range, and how many sprints a backlog takes at each pace.
 * Everything is worked out in the page (lib/tools/velocity.ts): nothing is sent or stored.
 */
export function VelocityCalculator({ labels, locale }: { labels: VelocityLabels; locale: Locale }) {
  const [sprints, setSprints] = useState('');
  const [backlog, setBacklog] = useState('');
  const [weeks, setWeeks] = useState('');
  const id = useId();

  const stats = velocityStats(parseVelocities(sprints));
  const left = positive(backlog);
  const length = positive(weeks);
  const ahead = stats && left ? forecast(stats, left) : null;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const span = (count: number | null) => {
    if (count === null) return labels.never;
    const text = plural(labels.sprintCount, count, locale, { count: number.format(count) });
    if (!length) return text;
    const total = count * length;
    return fill(labels.withWeeks, { sprints: text, weeks: plural(labels.weekCount, total, locale, { count: number.format(total) }) });
  };

  return (
    <div className="glass my-8 rounded-xl p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-sprints`} className={LABEL}>{labels.sprints}</label>
          <input id={`${id}-sprints`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="21, 18, 25, 23"
            value={sprints} onChange={e => setSprints(e.target.value)} aria-describedby={`${id}-sprints-hint`} className={FIELD} />
          <p id={`${id}-sprints-hint`} className="mt-1.5! mb-0! text-xs text-slate-600 dark:text-slate-400">{labels.sprintsHint}</p>
        </div>
        <div>
          <label htmlFor={`${id}-backlog`} className={LABEL}>{labels.backlog}</label>
          <input id={`${id}-backlog`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="120"
            value={backlog} onChange={e => setBacklog(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-weeks`} className={LABEL}>{labels.weeks}</label>
          <input id={`${id}-weeks`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="2"
            value={weeks} onChange={e => setWeeks(e.target.value)} className={FIELD} />
        </div>
      </div>

      <div role="status" className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-700">
        {!stats ? (
          <p className="m-0! text-sm text-slate-600 dark:text-slate-400">{labels.empty}</p>
        ) : (
          <>
            <h3 className="m-0! text-sm! font-semibold text-slate-900 dark:text-white">
              {labels.resultTitle} <span className="font-normal text-slate-600 dark:text-slate-400">· {plural(labels.sprintCount, stats.sprints, locale, { count: number.format(stats.sprints) })}</span>
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{labels.average}</dt>
                <dd className="m-0 mt-0.5 text-slate-900 dark:text-white">
                  <span className="text-2xl font-bold tabular-nums">{number.format(stats.average)}</span>{' '}
                  <span className="text-sm text-slate-600 dark:text-slate-400">{labels.perSprint}</span>
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <dt className="text-xs text-slate-600 dark:text-slate-400">{labels.range}</dt>
                <dd className="m-0 mt-0.5 text-slate-900 dark:text-white">
                  <span className="text-2xl font-bold tabular-nums">{fill(labels.rangeValue, { min: number.format(stats.min), max: number.format(stats.max) })}</span>{' '}
                  <span className="text-sm text-slate-600 dark:text-slate-400">{labels.perSprint}</span>
                </dd>
              </div>
            </dl>
            {ahead && (
              <>
                <h3 className="mt-5! mb-0! text-sm! font-semibold text-slate-900 dark:text-white">{labels.forecastTitle}</h3>
                <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]">
                  {([['likely', ahead.likely], ['best', ahead.best], ['worst', ahead.worst]] as const).map(([key, count]) => (
                    <div key={key} className="contents">
                      <dt className="text-slate-600 dark:text-slate-400">{labels[key]}</dt>
                      <dd className={`m-0 mb-1.5 text-slate-900 sm:mb-0 dark:text-white ${key === 'likely' ? 'font-semibold' : ''}`}>{span(count)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4! mb-0! text-xs leading-relaxed text-slate-600 dark:text-slate-400">{labels.caveat}</p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
