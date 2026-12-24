'use client';

import { useId, useState } from 'react';
import type { PrintCardsLabels } from '@/app/landingTypes';
import { DECK_CARDS, cleanCustomCards } from '@/lib/deck';

type Deck = keyof typeof DECK_CARDS | 'custom';
const DECKS: Deck[] = ['scrum', 'fibonacci', 'tshirt', 'powers', 'custom'];

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent-600/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-accent-400/25';

/**
 * A deck to print: pick one (or type your own), see the cards, print them. The print
 * style sheet (globals.css, .print-sheet) leaves only the cards on the paper, nine a page.
 * Nothing is generated or sent: the browser's own print dialog also saves a PDF.
 */
export function PrintableCards({ labels }: { labels: PrintCardsLabels }) {
  const [deck, setDeck] = useState<Deck>('scrum');
  const [custom, setCustom] = useState('1, 2, 3, 5, 8, ?');
  const id = useId();
  const cards = deck === 'custom' ? cleanCustomCards(custom.split(',')) : DECK_CARDS[deck];

  return (
    <div className="my-8">
      <div className="glass rounded-xl p-5 print:hidden">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-deck`} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{labels.deck}</label>
            <select id={`${id}-deck`} value={deck} onChange={e => setDeck(e.target.value as Deck)} className={FIELD}>
              {DECKS.map(d => <option key={d} value={d}>{labels.decks[d]}</option>)}
            </select>
          </div>
          {deck === 'custom' && (
            <div>
              <label htmlFor={`${id}-custom`} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{labels.custom}</label>
              <input id={`${id}-custom`} dir="ltr" value={custom} onChange={e => setCustom(e.target.value)}
                aria-describedby={`${id}-custom-hint`} autoComplete="off" className={FIELD} />
              <p id={`${id}-custom-hint`} className="mt-1.5! mb-0! text-xs text-slate-600 dark:text-slate-400">{labels.customHint}</p>
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={() => window.print()} disabled={cards.length === 0}
            className="btn-primary inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold disabled:opacity-50">
            {labels.print}
          </button>
          <p className="m-0! min-w-0 flex-1 basis-60 text-sm text-slate-600 dark:text-slate-400">{labels.hint}</p>
        </div>
      </div>

      <ul aria-label={labels.preview} dir="ltr" className="print-sheet mt-5! print:mt-0! mb-0! grid list-none! grid-cols-3 gap-2 p-0! sm:grid-cols-4 md:grid-cols-5">
        {cards.map(card => (
          <li key={card} className="print-card relative m-0! flex aspect-[5/7] items-center justify-center rounded-lg border border-slate-300 bg-white p-0! text-slate-900 shadow-card dark:border-slate-600">
            <span aria-hidden="true" className="print-corner absolute start-2 top-1.5 text-xs font-semibold text-accent-700">{card}</span>
            <span className="print-value text-2xl font-bold sm:text-3xl">{card}</span>
            <span aria-hidden="true" className="print-corner absolute end-2 bottom-1.5 rotate-180 text-xs font-semibold text-accent-700">{card}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
