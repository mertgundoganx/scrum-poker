'use client';

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import type { Room } from '@/lib/store';
import { cutText } from '@/lib/deck';
import { MAX_QUEUE, MAX_STORY } from '@/lib/limits';
import type { ParsedStories } from '@/lib/storyImport';
import { useLanguage } from '@/app/LanguageProvider';
import { IconX, IconCheck, IconChevronDown, IconList, IconPencil, IconMore } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { fill, plural } from '@/lib/i18n';
import { IconSkip, IconUpload } from './roomIcons';
import { STORY_LINE, FIELD, FIELD_EDGE, OUTLINE_BTN, ICON_HOVER, ICON_BTN, QUEUE_BTN } from './styles';
import { linkify } from './linkify';
import { Pip, CardFace } from './cards';
import { pasteOneLine, loadedStoryImport, loadStoryImport } from './browser';
import dynamic from 'next/dynamic';
import { type QueueControl } from './shared';
import type { RoomAction, Refusal } from './useRoomSession';

// A queued story's menu, on phones only: loaded when first opened.
const QueueItemMenu = dynamic(() => import('./QueueItemMenu').then(m => m.QueueItemMenu));

/** The current story, its timer, and the queue behind it: adding, importing, ordering and editing stories. */
export function StoryPanel({ room, canRun, canVote, cards, issueUrl, timer, roomAction, notSaved, quietIfStale, flashActionError }: {
  room: Room;
  /** We may run the round (the host, or anyone when the room allows it). */
  canRun: boolean;
  /** We vote (we aren't a spectator): waiting stories can be voted on ahead. */
  canVote: boolean;
  /** The deck, for voting ahead. */
  cards: string[];
  issueUrl: string;
  /** The shared timer, shown beside the story. */
  timer: ReactNode;
  roomAction: RoomAction;
  notSaved: Refusal;
  quietIfStale: Refusal;
  flashActionError: (message: string, ms?: number) => void;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  // Inline editing: the current story, or a queued one by index.
  const [storyDraft, setStoryDraft] = useState<string | null>(null);
  const [queueDraft, setQueueDraft] = useState<{ index: number; item: string; text: string } | null>(null);
  // A queued story's menu on phones, by the button that opened it.
  const [queueMenu, setQueueMenu] = useState<{ index: number; item: string; anchor: HTMLElement } | null>(null);
  // A story just moved or removed: the control to give the keyboard back to once the queue shows it (its row is new).
  const queueFocusRef = useRef<{ index: number; control: QueueControl } | null>(null);
  const [showQueue, setShowQueue] = useState(false);
  // The waiting story whose cards are out for a vote ahead.
  const [earlyOpen, setEarlyOpen] = useState<string | null>(null);
  const earlyByStory = new Map((room.early?.items ?? []).map(e => [e.item, e]));
  const earlyAgreed = room.early?.agreed ?? 0;
  const [queueInput, setQueueInput] = useState('');
  const [queueAddedCount, setQueueAddedCount] = useState(0);
  // Stories on their way to the server: the button waits (a second click would add them twice).
  const [queueSending, setQueueSending] = useState(false);
  const queueSendingRef = useRef(false);
  // Stories read from a file or pasted cells, waiting for "Add".
  const [importPreview, setImportPreview] = useState<ParsedStories | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const queueInputRef = useRef<HTMLTextAreaElement | null>(null);

  /** Vote on a waiting story ahead of its round; the same card again takes the vote back. */
  async function voteAhead(item: string, card: string | null) {
    await roomAction('early', card === null ? { item } : { item, card }, 0, 'POST', undefined, quietIfStale);
  }
  /** Record the waiting stories everyone who voted ahead agrees on. */
  async function settleAgreed() {
    await roomAction('early', { settle: true });
  }
  async function skipStory() {
    await roomAction('reset', { skip: true, fromItem: room?.currentItem ?? '' }, 0, 'POST', undefined, quietIfStale);
  }
  async function saveStory() {
    const text = storyDraft?.trim();
    setStoryDraft(null);
    if (!text || text === room?.currentItem) return;
    // Refused or lost on the way: the field comes back with the text in it, for another try.
    if (!await roomAction('item', { item: text, rename: true }, 0, 'POST', undefined, notSaved)) setStoryDraft(cur => cur ?? text);
  }
  /** Where a queued story is now: the row it was on, or wherever it moved to (-1 once it's gone or changed). */
  function queueIndexOf(item: string, index: number): number {
    const queue = room?.queue ?? [];
    return queue[index] === item ? index : queue.indexOf(item);
  }
  async function moveQueueItem(index: number, to: number, control: QueueControl) {
    queueFocusRef.current = { index: to, control };
    if (!await roomAction('queue', { op: 'move', index, to, item: room?.queue[index] }, 0, 'PATCH')) queueFocusRef.current = null;
  }
  /**
   * The story being edited was changed or removed by someone else: what was
   * typed waits in the box for new stories, with the reason (on another
   * story's row it would rename that one).
   */
  function rescueQueueDraft(draft: { item: string; text: string }) {
    const text = draft.text.trim();
    if (!text || text === draft.item) return;
    setQueueInput(prev => (prev.trim() ? `${prev.replace(/\n+$/, '')}\n${text}` : text));
    flashActionError(t.refusedItemGone, 4000);
    // Typing goes on there, if the field it was in is gone.
    if (!document.activeElement || document.activeElement === document.body) queueInputRef.current?.focus();
  }
  const draftGone = queueDraft !== null && queueIndexOf(queueDraft.item, queueDraft.index) === -1;
  const dropGoneDraft = useEffectEvent(() => {
    if (!queueDraft) return;
    setQueueDraft(null);
    rescueQueueDraft(queueDraft);
  });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the queue changed under the field (a stream snapshot)
    if (draftGone) dropGoneDraft();
  }, [draftGone]);
  async function saveQueueItem() {
    const draft = queueDraft;
    setQueueDraft(null);
    const text = draft?.text.trim();
    if (!draft || !text || text === draft.item) return;
    const index = queueIndexOf(draft.item, draft.index);
    if (index === -1) { rescueQueueDraft(draft); return; }
    const ok = await roomAction('queue', { op: 'edit', index, item: draft.item, text }, 0, 'PATCH', undefined, notSaved);
    // Kept as typed for another try (once the stream has the queue as it is, the story is found where it went).
    if (!ok) setQueueDraft(cur => cur ?? { ...draft, index, text });
  }

  // The story parser, ready for a paste by the time the queue panel is open.
  useEffect(() => {
    if (showQueue) loadStoryImport().catch(() => { /* offline: pasting stays plain text */ });
  }, [showQueue]);

  // A story moved or removed: its row (or its neighbour's) is a new one, and the
  // keyboard was on the old. It goes to the same control there, or the row's
  // first one that works, unless it has moved on to something else meanwhile.
  useEffect(() => {
    const want = queueFocusRef.current;
    if (!want) return;
    queueFocusRef.current = null;
    if (document.activeElement && document.activeElement !== document.body) return;
    const row = document.querySelector(`[data-queue-row="${want.index}"]`);
    const shown = [...(row?.querySelectorAll<HTMLButtonElement>('[data-queue-control]') ?? [])].filter(b => b.offsetParent !== null && !b.disabled);
    (shown.find(b => b.dataset.queueControl === want.control) ?? shown[0])?.focus();
  }, [room?.queue]);

  /** Add stories after the queued ones; false when they weren't added. */
  async function loadQueue(items: string[]): Promise<boolean> {
    // The ref answers at once: a fast second click comes before the button re-renders as busy.
    if (queueSendingRef.current) return false;
    queueSendingRef.current = true;
    setQueueSending(true);
    const ok = await roomAction('queue', { items, append: true }, 0, 'POST', undefined, notSaved);
    queueSendingRef.current = false;
    setQueueSending(false);
    if (ok && items.length > 0) {
      setQueueAddedCount(items.length);
      setTimeout(() => setQueueAddedCount(0), 2500);
    }
    if (ok) setQueueInput('');
    return ok;
  }
  /** Empty the queue and the current story. */
  async function clearQueue() {
    await roomAction('queue', { items: [] });
  }
  async function removeQueueItem(index: number, control: QueueControl) {
    const length = room?.queue.length ?? 0;
    // The keyboard goes on to the story that takes its place (or the one before the last).
    queueFocusRef.current = length > 1 ? { index: Math.min(index, length - 2), control } : null;
    // The story's text too: if the queue moved meanwhile, the server finds it.
    if (!await roomAction('queue', { index, item: room?.queue[index] }, 0, 'DELETE')) queueFocusRef.current = null;
  }

  // The story being edited: on its row, or wherever it moved meanwhile (gone: see dropGoneDraft).
  const draftRow = queueDraft ? queueIndexOf(queueDraft.item, queueDraft.index) : -1;
  // The phone menu of a queued story, while that story is still on its row.
  const openQueueMenu = queueMenu && canRun && room.queue[queueMenu.index] === queueMenu.item ? queueMenu : null;
  // Stories that still fit in the queue (the server cuts it to 100 before the first moves up to current).
  const queueRoom = Math.max(0, MAX_QUEUE - room.queue.length);
  // The typed lines as stories (blank lines and invisible marks are none).
  const typedStories = queueInput.split('\n').map(line => cutText(line, MAX_STORY)).filter(Boolean);
  async function importFromFile(file: File | undefined) {
    if (!file) return;
    const [text, { parseStories }] = await Promise.all([file.text().catch(() => ''), loadStoryImport()]);
    setImportPreview(parseStories(text));
  }
  /**
   * Cells pasted from a spreadsheet: with a header row they're read like a
   * file (preview first); without one each row becomes a line. Plain lines
   * are the browser's own paste (so undo keeps working).
   */
  function pasteStories(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const text = e.clipboardData.getData('text/plain');
    const { selectionStart: from, selectionEnd: to } = e.currentTarget;
    const put = (parsed: ParsedStories | null) => {
      if (parsed && parsed.columns.length > 0) { setImportPreview(parsed); return; }
      const insert = parsed && text.includes('\t') ? parsed.stories.join('\n') : text;
      setQueueInput(prev => prev.slice(0, from) + insert + prev.slice(to));
    };
    const storyImport = loadedStoryImport();
    if (storyImport) {
      const parsed = storyImport.parseStories(text);
      if (parsed.columns.length === 0 && !text.includes('\t')) return;
      e.preventDefault();
      put(parsed);
      return;
    }
    // The parser is still on its way (the queue was opened a moment ago): hold the paste for it.
    e.preventDefault();
    loadStoryImport().then(m => put(m.parseStories(text)), () => put(null));
  }
  async function addImported() {
    const preview = importPreview;
    if (!preview) return;
    const fits = preview.stories.slice(0, queueRoom);
    setImportPreview(null);
    // Not added: the preview comes back, for another try.
    if (fits.length && !await loadQueue(fits)) setImportPreview(cur => cur ?? preview);
  }

  return (
    <section aria-label={rt.story}
      className={`glass rounded-xl overflow-hidden ${room.currentItem ? 'border-s-[3px]! border-s-accent-500! dark:border-s-accent-400!' : ''}`}>
      {/* On phones the timer gets its own row under the story, which keeps the full width. */}
      <div className="px-4 pt-3 pb-2.5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
        <div className="flex-1 min-w-0">
          <p className={`eyebrow ${room.currentItem ? 'text-accent-700! dark:text-accent-400!' : ''}`}>
            {rt.story}
            {/* Voted on again: which vote this is */}
            {room.revotes ? <span data-vote-number className="ms-2 px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 normal-case tracking-normal">{fill(t.compareVote, { n: room.revotes + 1 })}</span> : null}
          </p>
          {room.currentItem && storyDraft !== null ? (
            <form className="mt-1 flex items-center gap-2" onSubmit={e => { e.preventDefault(); void saveStory(); }}>
              <input value={storyDraft} onChange={e => setStoryDraft(e.target.value)} onPaste={e => pasteOneLine(e)} autoFocus maxLength={MAX_STORY} aria-label={t.editStory}
                onKeyDown={e => { if (e.key === 'Escape') setStoryDraft(null); }}
                className={`${FIELD} ${FIELD_EDGE} flex-1 min-w-0 h-10 sm:h-9 px-2.5 rounded-lg text-base font-semibold`} dir="auto" />
              <button type="submit" className="shrink-0 h-10 sm:h-9 px-3 rounded-lg btn-primary text-white text-sm font-semibold">{t.btnSave}</button>
            </form>
          ) : room.currentItem ? (
            <div className="mt-1 flex items-start gap-1 group/story">
              <h2 className="min-w-0 text-base sm:text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 wrap-anywhere" dir="auto">{linkify(room.currentItem, issueUrl)}</h2>
              {canRun && (
                <button type="button" onClick={() => setStoryDraft(room.currentItem)} aria-label={t.editStory} title={t.editStory}
                  className="shrink-0 w-10 h-10 -my-2 sm:my-0 sm:w-7 sm:h-7 rounded-lg inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 opacity-80 sm:pointer-fine:opacity-0 sm:pointer-fine:group-hover/story:opacity-100 sm:pointer-fine:group-focus-within/story:opacity-100 focus-visible:opacity-100">
                  <IconPencil size={13} />
                </button>
              )}
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.queueEmpty}</p>
          )}
        </div>

        {/* Shared timer: how long this story has been discussed, or a countdown */}
        <div className="shrink-0 flex items-center gap-1 sm:-me-1.5">
          {timer}
          {/* Leave this story for later: back of the queue, next one up */}
          {room.currentItem && canRun && (
            <button type="button" onClick={skipStory} aria-label={t.skipStory} title={t.skipStory}
              className={`${ICON_BTN} inline-flex items-center justify-center text-slate-500 dark:text-slate-400 ${ICON_HOVER} transition-colors`}>
              <IconSkip size={14} />
            </button>
          )}
        </div>
      </div>

      {/* The queue: collapsed to one line until someone opens it */}
      <button
        type="button"
        onClick={() => setShowQueue(q => !q)}
        aria-expanded={showQueue}
        className="w-full h-10 px-4 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors -outline-offset-2!"
      >
        <span className="flex items-center gap-2 min-w-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <IconList size={14} className="shrink-0" />{t.queueTitle}
          {room.queue.length > 0 && <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 truncate">{room.queue.length} {t.queueRemaining}</span>}
        </span>
        <IconChevronDown size={16} className={`shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${showQueue ? 'rotate-180' : ''}`} />
      </button>
      {/* Waiting stories that need no discussion: everyone who voted ahead agrees */}
      {earlyAgreed > 0 && canRun && (
        <div role="status" className="border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 bg-accent-50/60 dark:bg-accent-500/10 text-sm text-slate-700 dark:text-slate-200">
          <span className="flex-1 basis-56 min-w-0">{plural(t.earlyAgreed, earlyAgreed, locale)}</span>
          <button type="button" onClick={settleAgreed} className="h-10 sm:h-8 px-3 rounded-lg btn-primary text-white text-xs font-semibold">{t.earlySettle}</button>
        </div>
      )}
      {showQueue && (
        <div data-queue-body className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
          {room.queue.length > 0 && (
            <ol className="max-h-64 overflow-y-auto">
              {room.queue.map((item, i) => (
                <li key={`${i}:${item}`} data-queue-row={i} className="flex flex-wrap items-center gap-1 ps-2.5 text-sm text-slate-600 dark:text-slate-300 group/q">
                  <span className="text-xs text-slate-500 dark:text-slate-400 w-5 shrink-0 tabular-nums">{i + 1}.</span>
                  {queueDraft && draftRow === i ? (
                    <form className="flex-1 flex items-center gap-1.5 min-w-0" onSubmit={e => { e.preventDefault(); void saveQueueItem(); }}>
                      <input value={queueDraft.text} onChange={e => setQueueDraft({ ...queueDraft, text: e.target.value })} onPaste={e => pasteOneLine(e)} autoFocus maxLength={MAX_STORY}
                        aria-label={t.editStory} onKeyDown={e => { if (e.key === 'Escape') setQueueDraft(null); }} dir="auto"
                        className={`${FIELD} ${FIELD_EDGE} flex-1 min-w-0 h-10 sm:h-8 px-2 rounded-md text-base sm:text-sm`} />
                      <button type="submit" className="shrink-0 h-10 sm:h-8 px-2.5 rounded-md btn-primary text-white text-xs font-semibold">{t.btnSave}</button>
                    </form>
                  ) : (
                    <>
                      <span className={`${STORY_LINE} flex-1 min-w-0 min-h-8 leading-8`} dir="auto" title={item}>{linkify(item, issueUrl)}</span>
                      {/* Votes cast ahead: how many (never whose or what), and our own card */}
                      {(earlyByStory.get(item)?.count ?? 0) > 0 && (
                        <span data-early-count title={plural(t.earlyCount, earlyByStory.get(item)?.count ?? 0, locale)}
                          className="shrink-0 px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {plural(t.earlyCount, earlyByStory.get(item)?.count ?? 0, locale)}
                        </span>
                      )}
                      {canVote && (
                        <button type="button" data-early-vote onClick={() => setEarlyOpen(cur => (cur === item ? null : item))} aria-expanded={earlyOpen === item}
                          title={t.earlyVote}
                          className="shrink-0 w-10 h-10 sm:w-8 sm:h-8 rounded-lg inline-flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800">
                          {/* The name is its text, so it always holds the card that shows */}
                          <span className="sr-only">{fill(t.earlyVoteFor, { story: item })} </span>
                          {earlyByStory.get(item)?.mine ? (
                            <span className="pc pc-match min-w-6 h-7 px-1 rounded-[4px] inline-flex items-center justify-center text-xs font-bold" dir="ltr"><CardFace card={earlyByStory.get(item)?.mine ?? ''} /></span>
                          ) : (
                            <span className="w-5 h-7 rounded-[4px] border-[1.5px] border-dashed border-slate-400 dark:border-slate-500 inline-flex items-center justify-center text-slate-400 dark:text-slate-500"><Pip className="w-1.5 h-2" /></span>
                          )}
                        </button>
                      )}
                      {/* From sm: the four buttons beside the story */}
                      {canRun && <span className="hidden sm:flex items-center opacity-80 sm:pointer-fine:opacity-0 sm:pointer-fine:group-hover/q:opacity-100 sm:pointer-fine:group-focus-within/q:opacity-100">
                        <button type="button" data-queue-control="up" onClick={() => moveQueueItem(i, i - 1, 'up')} disabled={i === 0} aria-label={`${t.moveUp}: ${item}`} title={t.moveUp}
                          className={`${QUEUE_BTN} ${ICON_HOVER} disabled:opacity-30`}>
                          <IconChevronDown size={14} className="rotate-180" />
                        </button>
                        <button type="button" data-queue-control="down" onClick={() => moveQueueItem(i, i + 1, 'down')} disabled={i === room.queue.length - 1} aria-label={`${t.moveDown}: ${item}`} title={t.moveDown}
                          className={`${QUEUE_BTN} ${ICON_HOVER} disabled:opacity-30`}>
                          <IconChevronDown size={14} />
                        </button>
                        <button type="button" data-queue-control="edit" onClick={() => setQueueDraft({ index: i, item, text: item })} aria-label={`${t.editStory}: ${item}`} title={t.editStory}
                          className={`${QUEUE_BTN} ${ICON_HOVER}`}>
                          <IconPencil size={13} />
                        </button>
                        <button type="button" data-queue-control="remove" onClick={() => removeQueueItem(i, 'remove')} aria-label={`${rt.removeStory}: ${item}`} title={rt.removeStory}
                          className={`${QUEUE_BTN} hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10`}>
                          <IconX size={14} />
                        </button>
                      </span>}
                      {/* On phones: one button with the four in its menu, so the story keeps the row */}
                      {canRun && (
                        <button type="button" data-queue-control="menu"
                          onClick={e => { const anchor = e.currentTarget; setQueueMenu(cur => (cur?.anchor === anchor ? null : { index: i, item, anchor })); }}
                          aria-haspopup="menu" aria-expanded={openQueueMenu?.index === i} aria-label={`${t.storyActions}: ${item}`} title={t.storyActions}
                          className={`${QUEUE_BTN} sm:hidden ${ICON_HOVER} ${openQueueMenu?.index === i ? 'bg-accent-50 dark:bg-accent-500/15 text-accent-700! dark:text-accent-300!' : ''}`}>
                          <IconMore size={16} />
                        </button>
                      )}
                    </>
                  )}
                  {/* The deck, to vote on this story ahead of its round */}
                  {canVote && earlyOpen === item && !(queueDraft && draftRow === i) && (
                    <div role="group" aria-label={fill(t.earlyVoteFor, { story: item })} className="basis-full flex flex-wrap items-center gap-1.5 pb-2 pt-0.5" dir="ltr">
                      {cards.map(card => {
                        const mine = earlyByStory.get(item)?.mine === card;
                        return (
                          <button key={card} type="button" aria-pressed={mine} aria-label={card}
                            onClick={() => { void voteAhead(item, mine ? null : card); }}
                            className={`pc pc-play min-w-10 h-11 sm:min-w-8 sm:h-9 px-1.5 rounded-md text-sm font-bold ${mine ? 'pc-match' : ''}`}><CardFace card={card} /></button>
                        );
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
          {room.queue.length > 0 && canVote && <p className="text-xs text-slate-500 dark:text-slate-400">{t.earlyHint}</p>}
          {openQueueMenu && (
            <QueueItemMenu
              anchor={openQueueMenu.anchor}
              label={`${t.storyActions}: ${openQueueMenu.item}`}
              first={openQueueMenu.index === 0}
              last={openQueueMenu.index === room.queue.length - 1}
              onMove={by => { setQueueMenu(null); void moveQueueItem(openQueueMenu.index, openQueueMenu.index + by, 'menu'); }}
              onEdit={() => { setQueueMenu(null); setQueueDraft({ index: openQueueMenu.index, item: openQueueMenu.item, text: openQueueMenu.item }); }}
              onRemove={() => { setQueueMenu(null); void removeQueueItem(openQueueMenu.index, 'menu'); }}
              onClose={returnFocus => { setQueueMenu(null); if (returnFocus) openQueueMenu.anchor.focus(); }}
            />
          )}

          {/* Adding stories: typed or pasted lines, spreadsheet cells, or a CSV file */}
          {canRun ? <>
          <div>
            <textarea
              ref={queueInputRef}
              value={queueInput}
              onChange={e => {
                // Each line cut to a story's length, never inside a character.
                const lines = e.target.value.split('\n').map(line => (line.length > MAX_STORY ? Array.from(line).slice(0, MAX_STORY).join('') : line));
                setQueueInput(lines.join('\n'));
              }}
              onPaste={pasteStories}
              placeholder={t.queuePlaceholder}
              aria-label={t.queuePlaceholder}
              rows={3}
              className={`${FIELD} ${FIELD_EDGE} w-full px-3 py-2 rounded-lg text-base sm:text-sm resize-none`}
            />
            {typedStories.length > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 text-end tabular-nums">
                {plural(t.queueLineCount, typedStories.length, locale)}
              </p>
            )}
            {typedStories.length > queueRoom && (
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">{plural(t.importTooMany, typedStories.length - queueRoom, locale)}</p>
            )}
          </div>
          {/* What a file or pasted table holds, before anything is added */}
          {importPreview && (
            <div role="status" className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 space-y-2">
              <p>
                {importPreview.stories.length === 0 ? t.importNone : plural(t.importFound, importPreview.stories.length, locale)}
                {importPreview.columns.length > 0 && <> {fill(t.importColumns, { columns: importPreview.columns.join(' + ') })}</>}
              </p>
              {importPreview.stories.length > queueRoom && (
                <p className="text-xs text-amber-700 dark:text-amber-400">{plural(t.importTooMany, importPreview.stories.length - queueRoom, locale)}</p>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => { void addImported(); }} disabled={importPreview.stories.length === 0 || queueRoom === 0}
                  className="h-10 sm:h-8 px-3 rounded-lg btn-primary text-white text-xs font-semibold disabled:opacity-40">{t.importAdd}</button>
                <button type="button" onClick={() => setImportPreview(null)}
                  className={`h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN}`}>{t.btnCancel}</button>
              </div>
            </div>
          )}
          {/* One row of one size; the buttons grow when a language needs two lines */}
          <div className="flex flex-wrap gap-2">
            {/* "N stories added" stays readable: inert for a moment, not dimmed like a disabled button */}
            <button
              type="button"
              onClick={() => {
                if (queueAddedCount > 0) return;
                // Only what fits: the server would drop the rest without a word.
                const items = typedStories.slice(0, queueRoom);
                if (items.length) void loadQueue(items);
              }}
              disabled={(typedStories.length === 0 || queueRoom === 0 || queueSending) && queueAddedCount === 0}
              aria-disabled={queueAddedCount > 0 || undefined}
              className={`flex-1 min-w-32 min-h-10 sm:min-h-9 h-auto py-1.5 leading-tight px-3 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${queueAddedCount > 0 ? 'border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 pointer-events-none' : 'btn-primary text-white'}`}
            >{queueAddedCount > 0 ? <><IconCheck size={15} className="shrink-0" /> {plural(t.queueAdded, queueAddedCount, locale)}</> : t.queueApply}</button>
            {/* Read here in the browser; only the story texts are sent */}
            <input ref={importFileRef} type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain" className="sr-only" tabIndex={-1} aria-hidden="true"
              onChange={e => { void importFromFile(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" onClick={() => importFileRef.current?.click()}
              className={`min-h-10 sm:min-h-9 h-auto py-1.5 leading-tight px-3 rounded-lg text-sm font-semibold ${OUTLINE_BTN} inline-flex items-center gap-1.5`}>
              <IconUpload size={14} />{t.importFile}
            </button>
            {(room.queue.length > 0 || room.currentItem) && (
              <button type="button" onClick={clearQueue} className={`min-h-10 sm:min-h-9 h-auto py-1.5 leading-tight px-3 rounded-lg text-sm font-semibold ${OUTLINE_BTN}`}>
                {t.queueClear}
              </button>
            )}
          </div>
          </> : room.queue.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">{t.queueEmpty}</p>}
        </div>
      )}
    </section>
  );
}
