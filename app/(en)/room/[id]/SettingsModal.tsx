/**
 * The profile dialog: name and avatar.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Participant } from '@/lib/store';
import { cutText } from '@/lib/deck';
import { nameSkeleton } from '@/lib/confusables';
import { initialOf } from '@/lib/room/names';
import { MAX_NAME } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { IconX } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { useFocusTrap } from '@/app/useFocusTrap';
import { Avatar, AvatarPicker } from './people';
import { FIELD, FIELD_EDGE } from './styles';
import { pasteOneLine } from './browser';
import type { LocalUser } from './shared';

/* ── Settings Modal ── */
export function SettingsModal({ user, others, onSave, onClose }: {
  user: LocalUser;
  /** Everyone else in the room: a name that reads like one of theirs is pointed out, not refused. */
  others: Participant[];
  onSave: (name: string, avatar: string) => Promise<void>;
  onClose: () => void;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const titleId = useId();
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [saving, setSaving] = useState(false);
  // Saved with nothing visible in it: said under the field.
  const [nameMissing, setNameMissing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const clashId = useId();
  const skeleton = nameSkeleton(cutText(name, MAX_NAME));
  const nameInUse = skeleton !== '' && others.some(o => nameSkeleton(o.name) === skeleton);
  useFocusTrap(dialogRef, mounted);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR-safe portal mount
  useEffect(() => { setMounted(true); }, []);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (saving) return;
    // As the server will store it: a name of only spaces or invisible marks is none.
    const clean = cutText(name, MAX_NAME);
    if (!clean) { setNameMissing(true); nameRef.current?.focus(); return; }
    setSaving(true);
    await onSave(clean, avatar);
    setSaving(false);
    onClose();
  }

  const modal = (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-slate-900/30 dark:bg-black/60" onClick={onClose} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="relative glass-strong rounded-xl w-full max-w-sm max-h-full overflow-y-auto overscroll-contain animate-pop-in">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-slate-800">
          <h2 id={titleId} className="font-bold text-slate-900 dark:text-slate-100 text-base">{t.settingsTitle}</h2>
          <button type="button" onClick={onClose} aria-label={rt.close} title={rt.close}
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <IconX size={14} />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
          <div>
            <div className="flex items-center gap-3">
              <Avatar p={{ id: user.id, name, avatar }} size="md" />
              <input ref={nameRef} type="text" value={name} onChange={e => { setName(e.target.value); setNameMissing(false); }} onPaste={e => pasteOneLine(e)}
                required autoFocus maxLength={MAX_NAME} aria-label={t.nameLabel} dir="auto"
                aria-invalid={nameMissing} aria-describedby={nameMissing ? errorId : nameInUse ? clashId : undefined}
                className={`${FIELD} flex-1 min-w-0 h-10 px-3 rounded-lg text-base sm:text-sm ${nameMissing ? 'border-red-400 dark:border-red-500/70' : FIELD_EDGE}`}
              />
            </div>
            {nameMissing && <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400 animate-pop-in">{t.errNameRequired}</p>}
            {/* Said, not refused: the room tags look-alike names so they can be told apart */}
            {!nameMissing && nameInUse && <p id={clashId} role="status" className="mt-1.5 text-xs text-amber-700 dark:text-amber-400 animate-pop-in">{t.nameInUse}</p>}
          </div>
          <AvatarPicker value={avatar} initial={initialOf(name, locale) || '?'} onChange={setAvatar} label={rt.avatar} />
          <button type="submit" disabled={saving} className="btn-primary w-full min-h-11 py-2.5 rounded-lg text-white font-semibold text-sm">
            {saving ? t.btnSaving : t.btnSave}
          </button>
        </form>
      </div>
    </div>
  );

  if (!mounted) return null;
  return createPortal(modal, document.body);
}
