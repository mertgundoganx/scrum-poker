'use client';

import { useState } from 'react';
import { useLanguage } from '@/app/LanguageProvider';
import { IconChevronDown, IconBookmark } from '@/app/icons';
import { fill } from '@/lib/i18n';
import { CardFace } from './cards';
import { STORY_LINE } from './styles';
import { linkify } from './linkify';

/**
 * Earlier stories by the estimate they got, under the hand: the ones for the
 * card just picked at a glance ("is this as big as what we called a 5?"), and
 * the whole list on demand.
 */
export function ReferenceStories({ references, cards, picked, issueUrl }: {
  /** Stories per card (see referenceStories in lib/room/insights.ts). */
  references: Map<string, string[]>;
  /** The deck, for the list's order. */
  cards: string[];
  /** Our own card this round, if any. */
  picked: string | undefined;
  issueUrl: string;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const forPicked = picked ? references.get(picked) : undefined;
  const listed = cards.filter(card => references.has(card));
  return (
    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm" data-reference-stories>
      {picked && forPicked && !open && (
        <p className="mb-2 flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-0.5 text-slate-600 dark:text-slate-300" aria-live="polite">
          <span className="font-medium">{fill(t.referenceFor, { card: picked })}:</span>
          {forPicked.map((story, i) => (
            <span key={story} className="max-w-full min-w-0 inline-flex">
              <span className={`${STORY_LINE} min-w-0 text-slate-900 dark:text-slate-100`} dir="auto" title={story}>{linkify(story, issueUrl)}</span>
              {i < forPicked.length - 1 && <span aria-hidden="true" className="ps-1.5 text-slate-400">·</span>}
            </span>
          ))}
        </p>
      )}
      <div className="flex justify-center">
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
          className="min-h-10 sm:min-h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
          <IconBookmark size={13} />{t.referenceTitle}
          <IconChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {open && (listed.length === 0 ? (
        <p className="mt-1 text-center text-slate-500 dark:text-slate-400">{t.referenceEmpty}</p>
      ) : (
        <dl className="mt-2 grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5">
          {listed.map(card => (
            <div key={card} className="contents">
              <dt className="justify-self-end">
                <span className={`pc min-w-8 h-8 px-1.5 rounded-[5px] inline-flex items-center justify-center text-sm font-bold ${card === picked ? 'pc-match' : ''}`} dir="ltr"><CardFace card={card} /></span>
              </dt>
              <dd className="min-w-0 flex flex-col gap-0.5 text-slate-700 dark:text-slate-200">
                {(references.get(card) ?? []).map(story => (
                  <span key={story} className={`${STORY_LINE} min-w-0`} dir="auto" title={story}>{linkify(story, issueUrl)}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}
