/**
 * People as the room shows them: the avatar (an emoji or the initial), the tag beside a look-alike
 * name, the avatar picker.
 */

import type { Participant } from '@/lib/store';
import { initialOf, nameTagOf } from '@/lib/room/names';
import { AVATARS } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { fill } from '@/lib/i18n';

export const AVATAR_PRESETS = AVATARS;

export function Avatar({ p, size = 'md' }: { p: Participant; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  const { locale } = useLanguage();
  const sz = size === 'xs' ? 'w-6 h-6 text-xs' : size === 'sm' ? 'w-8 h-8 text-sm' : size === 'lg' ? 'w-14 h-14 text-2xl' : 'w-10 h-10 text-base';
  // One plain circle for everyone: the emoji or the initial is what tells people apart.
  const circle = `${sz} rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 select-none`;
  if (p.avatar) return <div className={circle}>{p.avatar}</div>;
  return (
    <div className={`${circle} text-slate-700 dark:text-slate-200 font-semibold`}>
      {initialOf(p.name, locale)}
    </div>
  );
}

/** The tag after a name that reads like someone else's: two Aleynas become Aleyna K3F and Aleyna 7TW. */
export function NameTag({ id }: { id: string }) {
  const { t } = useLanguage();
  const tag = nameTagOf(id);
  const label = fill(t.nameTag, { tag });
  return (
    <span role="img" aria-label={label} title={label} dir="ltr"
      className="shrink-0 px-1 rounded text-[11px] leading-4 font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{tag}</span>
  );
}

/** Avatar chooser shared by the join screen and the profile modal. */
export function AvatarPicker({ value, initial, onChange, label }: {
  value: string; initial: string; onChange: (avatar: string) => void; label: string;
}) {
  const base = 'h-10 sm:h-9 w-full rounded-lg border flex items-center justify-center transition-[color,background-color,border-color,scale]';
  // The one picked: framed and tinted in the accent, a touch bigger.
  const on = 'border-accent-500 dark:border-accent-400 ring-1 ring-accent-500 dark:ring-accent-400 bg-accent-50 dark:bg-accent-500/15 scale-110';
  const off = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-400 dark:hover:border-slate-500 hover:scale-105';
  return (
    // Even rows instead of a ragged wrap. Fewer columns to touch: a touch screen makes every
    // button at least 40px wide (globals.css), and eight of those overflow the card.
    <div className="grid grid-cols-5 min-[360px]:grid-cols-6 min-[360px]:pointer-fine:grid-cols-8 gap-1.5" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange('')} aria-pressed={!value} aria-label={`${label}: ${initial}`}
        className={`${base} text-sm font-bold ${!value ? `${on} text-accent-700 dark:text-accent-300` : `${off} text-slate-500 dark:text-slate-400`}`}
      >{initial}</button>
      {AVATAR_PRESETS.map(em => (
        <button key={em} type="button" onClick={() => onChange(em)} aria-pressed={value === em} aria-label={`${label} ${em}`}
          className={`${base} text-base ${value === em ? on : off}`}
        >{em}</button>
      ))}
    </div>
  );
}
