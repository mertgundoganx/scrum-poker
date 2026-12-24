'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Room, ChatMessage } from '@/lib/store';
import { lookalikeIds } from '@/lib/room/names';
import { MAX_CHAT } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { IconChat, IconX, IconArrowRight } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { NameTag } from './people';
import { FIELD, FIELD_EDGE } from './styles';
import { pasteOneLine } from './browser';
import { type LocalUser } from './shared';
import type { RoomAction, Refusal } from './useRoomSession';

/** The room's chat: a bottom sheet on phones, a floating panel from sm. What's being typed stays while it is closed. */
export function ChatPanel({ open, chatMessages, participants, user, onEscape, onHide, roomAction, notSaved }: {
  open: boolean;
  chatMessages: ChatMessage[];
  participants: Room['participants'];
  user: LocalUser;
  /** Escape was pressed in the panel. */
  onEscape: () => void;
  /** The panel's own close button. */
  onHide: () => void;
  roomAction: RoomAction;
  notSaved: Refusal;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  async function sendChatMessage() {
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    const ok = await roomAction('chat', { userId: user.id, text }, 0, 'POST', undefined, notSaved);
    if (!ok) {
      // Restore input so user can retry (unless a new message is being typed already)
      setChatInput(prev => prev || text);
    }
  }

  // Auto-scroll chat to bottom, also when it opens on older messages
  useEffect(() => {
    if (open) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, open]);

  // The chat's authors as their messages name them, and the people here now: a
  // message from one of two Aleynas says which (one may have left, or renamed).
  const chatLookalikes = useMemo(() => lookalikeIds([
    ...Object.values(participants).map(p => [p.id, p.name] as const),
    ...chatMessages.map(m => [m.userId, m.userName] as const),
  ]), [participants, chatMessages]);

  if (!open) return null;
  return (
    <aside aria-label={t.chatTitle} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onEscape(); } }}
      className="fixed z-40 glass-strong flex flex-col overflow-hidden animate-pop-in max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[60dvh] max-sm:rounded-t-xl max-sm:pb-[env(safe-area-inset-bottom)] sm:end-3 sm:bottom-3 sm:w-72 sm:h-96 sm:max-h-[calc(100dvh-5rem)] sm:rounded-xl">
      {/* Header */}
      <div className="ps-4 pe-2 h-11 shrink-0 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2"><IconChat size={15} className="text-slate-500 dark:text-slate-400" />{t.chatTitle}</span>
        <button type="button" onClick={onHide}
          aria-label={rt.close} title={rt.close}
          className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
          <IconX size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2" role="log" aria-live="polite">
        {chatMessages.length === 0 && (
          <p className="text-center text-slate-500 dark:text-slate-400 text-[13px] py-8">{t.chatEmpty}</p>
        )}
        {chatMessages.map(msg => {
          const isOwn = msg.userId === user.id;
          return (
            <div key={msg.id} className={`flex gap-1.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
              <div className={`max-w-[85%] ${isOwn ? 'text-end' : ''}`}>
                {!isOwn && (
                  <p className="flex items-center gap-1 min-w-0 mb-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="truncate" dir="auto" title={msg.userName}>{msg.userName}</span>
                    {chatLookalikes.has(msg.userId) && <NameTag id={msg.userId} />}
                  </p>
                )}
                <div dir="auto" className={`inline-block max-w-full px-2.5 py-1.5 rounded-xl text-[13px] leading-snug text-start wrap-anywhere ${isOwn
                  ? 'bg-accent-50 dark:bg-accent-500/15 text-slate-900 dark:text-slate-50 ring-1 ring-inset ring-accent-100 dark:ring-accent-500/25 rounded-se-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-ss-sm'
                  }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="px-2.5 py-2 shrink-0 border-t border-slate-200 dark:border-slate-800">
        <form onSubmit={e => { e.preventDefault(); sendChatMessage(); }} className="flex gap-1.5">
          <input
            type="text"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onPaste={e => pasteOneLine(e)}
            dir="auto"
            placeholder={t.chatPlaceholder}
            aria-label={t.chatPlaceholder}
            maxLength={MAX_CHAT}
            className={`${FIELD} ${FIELD_EDGE} flex-1 min-w-0 h-10 sm:h-9 px-3 rounded-lg text-base sm:text-sm`}
          />
          <button
            type="submit"
            disabled={!chatInput.trim()}
            aria-label={rt.send}
            title={rt.send}
            className="w-10 h-10 sm:w-9 sm:h-9 shrink-0 rounded-lg btn-primary text-white flex items-center justify-center disabled:opacity-30"
          ><IconArrowRight size={16} strokeWidth={2.5} className="-rotate-90" /></button>
        </form>
      </div>
    </aside>
  );
}
