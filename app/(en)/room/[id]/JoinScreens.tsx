'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Participant } from '@/lib/store';
import { cutText } from '@/lib/deck';
import { initialOf } from '@/lib/room/names';
import { MAX_NAME } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { LogoMark } from '@/app/Logo';
import { localizedPath } from '@/lib/localePath';
import { ROOM_TEXT } from './roomText';
import { Avatar, AvatarPicker } from './people';
import { IconAlert, IconDoor, IconLock } from './roomIcons';
import { FIELD, FIELD_EDGE } from './styles';
import { pasteOneLine } from './browser';
import type { JoinResult } from './shared';

/** Still deciding between joining with the saved name and the join form. */
export function RoomSplash() {
  const { t } = useLanguage();
  return (
    <main className="min-h-screen flex items-center justify-center p-4" role="status" aria-live="polite">
      <span className="sr-only">{t.btnJoining}</span>
      <LogoMark size={40} />
    </main>
  );
}

/** Closed to new people: nothing to fill in. */
export function RoomClosedScreen({ roomName }: { roomName?: string }) {
  const { t, locale } = useLanguage();
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-strong rounded-xl p-8 text-center w-full max-w-sm animate-pop-in">
        <div className="mx-auto mb-4 w-14 h-14 rounded-xl bg-accent-50 dark:bg-accent-500/15 text-accent-600 dark:text-accent-400 flex items-center justify-center">
          <IconLock size={26} strokeWidth={1.75} />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1 wrap-anywhere" dir="auto">{roomName ?? t.roomClosed}</h1>
        <p role="alert" className="text-slate-600 dark:text-slate-300 text-sm mb-5">{t.errRoomClosed}</p>
        <Link href={localizedPath(locale, '/')} prefetch={false} className="btn-primary inline-flex items-center justify-center h-11 px-5 rounded-lg text-white font-semibold text-sm">{t.btnHome}</Link>
      </div>
    </main>
  );
}

/** The first join: a name, an avatar, one button. */
export function JoinForm({ roomName, defaults, joining, joinError, onJoin }: {
  roomName?: string;
  defaults: { name: string; avatar: string };
  joining: boolean;
  /** Why joining failed, as a kind: its text follows the language (picked in the browser, maybe after the failure). */
  joinError: JoinResult | 'offline' | null;
  onJoin: (name: string, avatar: string) => Promise<void>;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const [nameInput, setNameInput] = useState(defaults.name);
  const [avatarInput, setAvatarInput] = useState(defaults.avatar);
  // The name was left empty.
  const [nameMissing, setNameMissing] = useState(false);

  function joinErrorText(result: JoinResult | 'offline'): string {
    switch (result) {
      case 'offline': return t.errConnection;
      case 'full': return t.errRoomFull;
      case 'closed': return t.errRoomClosed;
      case 'not_found': return t.errRoomNotFound;
      case 'rate_limited': return t.actionRateLimited;
      default: return t.errJoin;
    }
  }
  function handleFirstJoin(e: React.SyntheticEvent) {
    e.preventDefault();
    if (joining) return;
    // Said inline, like on the home page, instead of a button that silently does nothing.
    // The name as the server keeps it: only spaces or invisible marks count as none.
    const name = cutText(nameInput, MAX_NAME);
    if (!name) {
      setNameMissing(true);
      document.getElementById('join-name')?.focus();
      return;
    }
    void onJoin(name, avatarInput);
  }

  const preview: Participant = { id: 'p', name: nameInput || '?', avatar: avatarInput };
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      {/* No entrance animation: this is the page's first content, in the HTML, and a card that starts
          transparent is never counted as painted (the fade runs without a repaint). */}
      <div className="glass-strong rounded-xl w-full max-w-sm overflow-hidden">
        <div className="px-5 pt-6 pb-3 flex flex-col items-center text-center">
          <div className="mb-2"><LogoMark size={40} /></div>
          {/* Which room this is: the name the team gave it, under "Join room". */}
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.joinTitle}
            {roomName && <span className="block mt-0.5 text-base font-medium text-slate-600 dark:text-slate-300 wrap-anywhere" dir="auto">{roomName}</span>}
          </h1>
        </div>
        <form onSubmit={handleFirstJoin} noValidate className="px-5 pb-5 space-y-3">
          <div>
            <div className="flex items-center gap-3">
              <Avatar p={preview} size="md" />
              <input id="join-name" type="text" value={nameInput} onChange={e => { setNameInput(e.target.value); setNameMissing(false); }} onPaste={e => pasteOneLine(e)} dir="auto" placeholder={t.nameLabel} aria-label={t.nameLabel} required autoFocus maxLength={MAX_NAME}
                aria-invalid={nameMissing} aria-describedby={nameMissing ? 'join-name-error' : undefined}
                className={`${FIELD} flex-1 min-w-0 h-10 px-3 rounded-lg text-base sm:text-sm ${nameMissing ? 'border-red-400 dark:border-red-500/70' : FIELD_EDGE}`}
              />
            </div>
            {nameMissing && <p id="join-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400 animate-pop-in">{t.errNameRequired}</p>}
          </div>
          <AvatarPicker value={avatarInput} initial={initialOf(nameInput, locale) || '?'} onChange={setAvatarInput} label={rt.avatar} />
          {joinError && <p role="alert" className="text-red-600 dark:text-red-400 text-xs flex items-center gap-1.5"><IconAlert size={14} className="shrink-0" />{joinErrorText(joinError)}</p>}
          <button type="submit" disabled={joining} className="btn-primary w-full min-h-11 py-2.5 rounded-lg text-white font-semibold text-sm">
            {joining ? t.btnJoining : t.btnJoinShort}
          </button>
        </form>
      </div>
    </main>
  );
}

/** The room is gone, or the host removed us. */
export function RoomGoneScreen({ kicked }: { kicked: boolean }) {
  const { t, locale } = useLanguage();
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-strong rounded-xl p-8 text-center max-w-xs animate-pop-in">
        <div className="mx-auto mb-4 w-14 h-14 rounded-xl bg-accent-50 dark:bg-accent-500/15 text-accent-600 dark:text-accent-400 flex items-center justify-center">
          <IconDoor size={28} strokeWidth={1.75} />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">{kicked ? t.kickedTitle : t.roomGoneTitle}</h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm mb-5">{kicked ? t.kickedSub : t.roomGoneSub}</p>
        <Link href={localizedPath(locale, '/')} prefetch={false} className="btn-primary inline-flex items-center justify-center h-11 px-5 rounded-lg text-white font-semibold text-sm">{t.btnHome}</Link>
      </div>
    </main>
  );
}

/** Joined, waiting for the room. */
export function RoomConnecting() {
  const { t } = useLanguage();
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center" role="status">
        <div className="mb-3 inline-block"><LogoMark size={44} /></div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t.connecting}</p>
      </div>
    </main>
  );
}
