'use client';

import { useId, useState } from 'react';
import type { CapacityLabels } from '@/app/landingTypes';
import { fill, plural } from '@/lib/i18n';
import { DEFAULT_FOCUS, capacity, parseAmount, suggestedPoints } from '@/lib/tools/capacity';
import type { Locale } from '@/lib/translations';

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-600/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:ring-accent-400/25';
const LABEL = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200';
const HINT = 'mt-1.5! mb-0! text-xs text-slate-600 dark:text-slate-400';
const TILE = 'rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900';
const TERM = 'text-xs text-slate-600 dark:text-slate-400';
const UNIT = 'text-sm text-slate-600 dark:text-slate-400';

/**
 * The person-days a team has for a sprint, the part of them that goes to sprint work,
 * and the points a past velocity suggests for that many.
 * Everything is worked out in the page (lib/tools/capacity.ts): nothing is sent or stored.
 */
export function CapacityCalculator({ labels, locale }: { labels: CapacityLabels; locale: Locale }) {
  const [people, setPeople] = useState('');
  const [days, setDays] = useState('');
  const [daysOff, setDaysOff] = useState('');
  const [focus, setFocus] = useState(String(DEFAULT_FOCUS));
  const [velocity, setVelocity] = useState('');
  const [usual, setUsual] = useState('');
  const id = useId();

  const team = parseAmount(people);
  const length = parseAmount(days);
  // An empty or unreadable field counts as what it starts with: no days off, the usual focus.
  const result = team !== null && length !== null
    ? capacity({ people: team, days: length, daysOff: parseAmount(daysOff) ?? 0, focus: parseAmount(focus) ?? DEFAULT_FOCUS })
    : null;
  const pace = parseAmount(velocity);
  const before = parseAmount(usual);
  const points = result && pace !== null && before !== null ? suggestedPoints(pace, before, result.available) : null;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });

  return (
    <div className="glass my-8 rounded-xl p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-people`} className={LABEL}>{labels.people}</label>
          <input id={`${id}-people`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="6"
            value={people} onChange={e => setPeople(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-days`} className={LABEL}>{labels.days}</label>
          <input id={`${id}-days`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="10"
            value={days} onChange={e => setDays(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-off`} className={LABEL}>{labels.daysOff}</label>
          <input id={`${id}-off`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="0"
            value={daysOff} onChange={e => setDaysOff(e.target.value)} aria-describedby={`${id}-off-hint`} className={FIELD} />
          <p id={`${id}-off-hint`} className={HINT}>{labels.daysOffHint}</p>
        </div>
        <div>
          <label htmlFor={`${id}-focus`} className={LABEL}>{labels.focus}</label>
          <input id={`${id}-focus`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder={String(DEFAULT_FOCUS)}
            value={focus} onChange={e => setFocus(e.target.value)} aria-describedby={`${id}-focus-hint`} className={FIELD} />
          <p id={`${id}-focus-hint`} className={HINT}>{labels.focusHint}</p>
        </div>
        <div>
          <label htmlFor={`${id}-velocity`} className={LABEL}>{labels.velocity}</label>
          <input id={`${id}-velocity`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="30"
            value={velocity} onChange={e => setVelocity(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-usual`} className={LABEL}>{labels.usual}</label>
          <input id={`${id}-usual`} dir="ltr" inputMode="decimal" autoComplete="off" placeholder="60"
            value={usual} onChange={e => setUsual(e.target.value)} aria-describedby={`${id}-usual-hint`} className={FIELD} />
          <p id={`${id}-usual-hint`} className={HINT}>{labels.usualHint}</p>
        </div>
      </div>

      <div role="status" aria-live="polite" className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-700">
        {!result ? (
          <p className="m-0! text-sm text-slate-600 dark:text-slate-400">{labels.empty}</p>
        ) : (
          <>
            <h3 className="m-0! text-sm! font-semibold text-slate-900 dark:text-white">{labels.resultTitle}</h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className={TILE}>
                <dt className={TERM}>{labels.available}</dt>
                <dd className="m-0 mt-0.5 text-slate-900 dark:text-white">
                  <span className="text-2xl font-bold tabular-nums">{number.format(result.available)}</span>{' '}
                  <span className={UNIT}>{plural(labels.personDays, result.available, locale)}</span>
                </dd>
              </div>
              <div className={TILE}>
                <dt className={TERM}>{fill(labels.focused, { focus: percent.format(result.focus / 100) })}</dt>
                <dd className="m-0 mt-0.5 text-slate-900 dark:text-white">
                  <span className="text-2xl font-bold tabular-nums">{number.format(result.focused)}</span>{' '}
                  <span className={UNIT}>{plural(labels.personDays, result.focused, locale)}</span>
                </dd>
              </div>
              {points !== null && (
                <div className={`${TILE} sm:col-span-2`}>
                  <dt className={TERM}>{labels.suggested}</dt>
                  <dd className="m-0 mt-0.5 text-slate-900 dark:text-white">
                    <span className="text-2xl font-bold tabular-nums">{number.format(points)}</span>{' '}
                    <span className={UNIT}>{plural(labels.points, points, locale)}</span>
                  </dd>
                </div>
              )}
            </dl>
            {points !== null && (
              <p className="mt-4! mb-0! text-xs leading-relaxed text-slate-600 dark:text-slate-400">{labels.caveat}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
