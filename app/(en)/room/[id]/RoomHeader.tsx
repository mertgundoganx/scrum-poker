'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Room, DeckType } from '@/lib/store';
import { splitCardInput, limitCardInput, cleanCustomCards, cutText } from '@/lib/deck';
import { type RoundView } from '@/lib/room/stats';
import { MAX_CARD, MAX_CUSTOM_CARDS, MIN_CUSTOM_CARDS } from '@/lib/limits';
import { useLanguage } from '@/app/LanguageProvider';
import { LogoMark } from '@/app/Logo';
import { localizedPath } from '@/lib/localePath';
import { IconLink, IconCopy, IconChat, IconCoffee, IconCheck, IconChevronDown, IconLayers, IconPencil } from '@/app/icons';
import { RoomMoreMenu, type MenuSettings, type SettingSwitch } from './RoomMoreMenu';
import { ROOM_TEXT } from './roomText';
import { useFocusTrap, onMenuKeyDown } from '@/app/useFocusTrap';
import { Avatar } from './people';
import { IconLock, DECK_ICONS } from './roomIcons';
import { HDR_BTN, FIELD, FIELD_EDGE, OUTLINE_BTN, ACTIVE_BTN, MENU_ON, MENU_OFF, MENU_CHECK } from './styles';
import { pasteOneLine, copyOwnerLink, inviteQr, copyText } from './browser';
import { type LocalUser } from './shared';
import type { RoomAction, Refusal } from './useRoomSession';
import { deckOptionsFor } from './decks';

/** The room's bar: its name, the invite link, the deck, chat, profile and the More menu. */
export function RoomHeader({ roomId, room, user, view, settings, chatOpen, unreadChat, chatButtonRef, toggleChat, soundOn, toggleSound, toggleKept, onOpenProfile, onShowShortcuts, onPresent, onMenuOpen, roomAction, flashActionError, reportRefusal, notSaved }: {
  roomId: string;
  room: Room;
  user: LocalUser;
  view: RoundView;
  settings: MenuSettings;
  chatOpen: boolean;
  unreadChat: number;
  chatButtonRef: RefObject<HTMLButtonElement | null>;
  toggleChat: () => void;
  soundOn: boolean;
  toggleSound: () => void;
  toggleKept: () => Promise<void>;
  onOpenProfile: () => void;
  onShowShortcuts: () => void;
  onPresent: () => void;
  /** The More menu opens: the room's other popovers close. */
  onMenuOpen: () => void;
  roomAction: RoomAction;
  flashActionError: (message: string, ms?: number) => void;
  reportRefusal: Refusal;
  notSaved: Refusal;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const { deckType, isMeSpectator, isCreator } = view;
  const [showDeckPicker, setShowDeckPicker] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customCardsInput, setCustomCardsInput] = useState('');
  // Applied with fewer than two different cards: said under the field.
  const [customCardsInvalid, setCustomCardsInvalid] = useState(false);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // Close deck picker / custom input on click outside. React listens on the
  // document too, so stopPropagation inside can't keep a click from here:
  // a click in the custom deck field would close it (and its form with it).
  const deckWrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showDeckPicker && !showCustomInput) return;
    function handleClick(e: MouseEvent) {
      if (e.target instanceof Node && deckWrapRef.current?.contains(e.target)) return;
      setShowDeckPicker(false); setShowCustomInput(false);
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showDeckPicker, showCustomInput]);

  // Keyboard focus moves into the header popovers and back out when they close.
  const shareRef = useRef<HTMLDivElement>(null);
  const deckMenuRef = useRef<HTMLDivElement>(null);
  const customRef = useRef<HTMLDivElement>(null);
  useFocusTrap(shareRef, showShare);
  useFocusTrap(deckMenuRef, showDeckPicker, { trap: false });
  useFocusTrap(customRef, showCustomInput);

  // Escape closes the header popovers (share / deck picker / custom deck)
  useEffect(() => {
    if (!showShare && !showDeckPicker && !showCustomInput) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      setShowShare(false); setShowDeckPicker(false); setShowCustomInput(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showShare, showDeckPicker, showCustomInput]);

  // Lazy-generate the invite QR when the share menu opens
  useEffect(() => {
    if (!showShare || !room?.id) return;
    let alive = true;
    inviteQr(`${window.location.origin}/room/${room.id}`)
      .then(url => { if (alive) setQrDataUrl(url); })
      .catch(() => {});
    return () => { alive = false; };
  }, [showShare, room?.id]);

  async function changeSetting(key: SettingSwitch, value: boolean) {
    await roomAction('settings', { [key]: value });
  }
  /** The issue link pattern; false when the server refused it (not https, no {key}). */
  async function changeIssueUrl(url: string): Promise<boolean> {
    let invalid = false;
    // The menu says why a link is wrong; any other refusal is said here.
    const ok = await roomAction('settings', { issueUrl: url }, 0, 'POST', undefined, (status, code) => { if (status === 400) invalid = true; else reportRefusal(status, code); });
    return ok || !invalid;
  }
  async function changeDeck(dt: DeckType, custom?: string[]) {
    const ok = await roomAction('deck', { userId: user.id, deckType: dt, ...(custom ? { customCards: custom } : {}) }, 0, 'POST', undefined, custom ? notSaved : undefined);
    setShowDeckPicker(false);
    // Typed cards that weren't taken: the field opens again with them, for another try.
    if (!ok && custom) { setCustomCardsInput(custom.join(', ')); setCustomCardsInvalid(false); setShowCustomInput(true); }
  }
  function copyCode() {
    const url = `${window.location.origin}/room/${roomId}`;
    copyText(url, () => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  /* ── Presentation helpers ── */
  const canChangeDeck = isCreator && !room.locked && !room.revealed;
  const deckOptions = deckOptionsFor(t);
  const deckLabelOf = (value: DeckType) => deckOptions.find(o => o.value === value)?.label ?? value;
  const deckLabel = deckLabelOf(deckType);
  // The cards as the server keeps them (cleaned, duplicates once), and how many different ones were typed.
  const typedCards = splitCardInput(customCardsInput);
  const customCards = cleanCustomCards(typedCards);
  const typedCardCount = new Set(typedCards.map(c => cutText(c, MAX_CARD)).filter(Boolean)).size;
  function applyCustomDeck() {
    if (customCards.length < MIN_CUSTOM_CARDS) {
      setCustomCardsInvalid(true);
      customInputRef.current?.focus();
      return;
    }
    void changeDeck('custom', customCards);
    setShowCustomInput(false);
  }
  const DeckIcon = DECK_ICONS[deckType] ?? IconLayers;
  const specShort = t.specGoBreak.split(/[(（]/)[0].trim();
  const pickDeck = (value: DeckType) => {
    if (value === 'custom') {
      setShowDeckPicker(false);
      setCustomCardsInput(room.customCards?.join(', ') ?? '');
      setCustomCardsInvalid(false);
      setShowCustomInput(true);
    } else {
      changeDeck(value);
    }
  };

  return (
    <header className="glass border-b border-slate-200 dark:border-slate-800" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="max-w-4xl mx-auto px-3 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Not prefetched: the home page is rarely where a room session goes next. */}
          <Link href={localizedPath(locale, '/')} prefetch={false} aria-label={t.btnHome} title={t.btnHome}
            className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg border border-transparent flex items-center justify-center hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0">
            <LogoMark size={22} />
          </Link>
          <h1 className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base truncate min-w-0" title={room.name} dir="auto">{room.name}</h1>
          {settings.closed && (
            <span className="shrink-0 inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" title={t.errRoomClosed}>
              <IconLock size={11} /><span className="max-sm:sr-only">{t.roomClosed}</span>
            </span>
          )}
          <div className="relative max-sm:static shrink-0">
            <button
              type="button"
              onClick={() => setShowShare(p => !p)}
              aria-haspopup="dialog"
              aria-expanded={showShare}
              aria-label={t.shareRoom}
              title={t.shareRoom}
              className={`${HDR_BTN} gap-1.5 w-10 sm:w-auto sm:px-2.5 text-xs font-semibold ${showShare ? ACTIVE_BTN : ''}`}
            >
              <IconLink size={16} />
              <span className="hidden sm:inline">{t.shareRoom}</span>
            </button>
            {showShare && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowShare(false)} />
                <div ref={shareRef} role="dialog" aria-label={t.shareRoom}
                  className="z-50 glass-strong rounded-xl animate-pop-in p-3 space-y-2 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain max-sm:fixed max-sm:inset-x-3 max-sm:top-[calc(env(safe-area-inset-top)+4rem)] sm:absolute sm:start-0 sm:top-full sm:mt-2 sm:w-64">
                  <p className="eyebrow">{t.shareRoom}</p>
                  <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-mono text-slate-700 dark:text-slate-300 flex-1 truncate" dir="ltr" title={`${window.location.origin}/room/${room.id}`}>{`${window.location.origin}/room/${room.id}`}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { copyCode(); setShowShare(false); }}
                    className={`w-full h-10 flex items-center gap-2 px-3 rounded-lg text-sm font-semibold transition-colors border ${copied ? 'border-emerald-600/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : OUTLINE_BTN}`}
                  >
                    {copied ? <IconCheck size={16} /> : <IconCopy size={16} />} {copied ? t.linkCopied : t.copyLink}
                  </button>
                  {qrDataUrl && (
                    <div className="flex flex-col items-center gap-1.5 pt-1">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                      <img src={qrDataUrl} alt={t.qrAlt} className="w-36 h-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1.5" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">{t.qrHint}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Spectator (break) toggle — inline from md, otherwise in the more-menu */}
          <button
            type="button"
            onClick={() => roomAction('spectator', { spectator: !isMeSpectator })}
            title={isMeSpectator ? t.specComeBack : t.specGoBreak}
            aria-label={isMeSpectator ? t.specComeBack : t.specGoBreak}
            aria-pressed={isMeSpectator}
            className={`hidden md:flex h-9 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors shrink-0 border cursor-pointer ${isMeSpectator
              ? 'border-amber-400/70 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
          >
            <IconCoffee size={16} />
            <span className="hidden lg:inline">{isMeSpectator ? t.specComeBack : specShort}</span>
          </button>

          {/* Deck: picker for the host, plain label for everyone else */}
          <div ref={deckWrapRef} className="relative max-md:contents" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
            {canChangeDeck ? (
              <button
                type="button"
                onClick={() => { setShowDeckPicker(prev => !prev); setShowCustomInput(false); }}
                aria-haspopup="menu"
                aria-expanded={showDeckPicker}
                aria-label={`${rt.deck}: ${deckLabel}`}
                className={`${HDR_BTN} hidden md:flex gap-1.5 px-2.5 text-xs font-medium ${showDeckPicker ? ACTIVE_BTN : ''}`}
              >
                <DeckIcon size={16} />
                <span>{deckLabel}</span>
                <IconChevronDown size={14} className={`text-slate-500 dark:text-slate-400 transition-transform ${showDeckPicker ? 'rotate-180' : ''}`} />
              </button>
            ) : (
              <span className="hidden md:inline-flex h-9 items-center gap-1.5 px-1.5 text-xs font-medium text-slate-700 dark:text-slate-200" title={rt.deck}>
                <DeckIcon size={16} className="text-slate-500 dark:text-slate-400" />
                <span className="sr-only">{rt.deck}: </span>
                <span>{deckLabel}</span>
              </span>
            )}

            {/* Preset dropdown */}
            {showDeckPicker && canChangeDeck && (
              <div ref={deckMenuRef} role="menu" aria-label={rt.deck} onKeyDown={onMenuKeyDown} className="absolute end-0 top-full mt-2 z-50 w-60 glass-strong rounded-xl animate-pop-in overflow-hidden py-1">
                {deckOptions.map(opt => (
                  <button key={opt.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={deckType === opt.value}
                    onClick={() => pickDeck(opt.value)}
                    className={`w-full h-10 flex items-center gap-2.5 px-3 text-sm text-start transition-colors -outline-offset-2! ${deckType === opt.value ? MENU_ON : MENU_OFF}`}
                  >
                    <opt.Icon size={16} className={deckType === opt.value ? 'shrink-0' : 'shrink-0 text-slate-500 dark:text-slate-400'} />
                    <span className="flex-1">{opt.label}</span>
                    {deckType === opt.value && <IconCheck size={16} className={MENU_CHECK} />}
                  </button>
                ))}
              </div>
            )}

            {/* Custom deck input panel (sheet under the header on phones) */}
            {showCustomInput && (
              <div ref={customRef} role="dialog" aria-label={t.customDeckTitle}
                className="z-50 glass-strong rounded-xl animate-pop-in p-3 space-y-2.5 max-md:fixed max-md:inset-x-3 max-md:top-[calc(env(safe-area-inset-top)+4rem)] md:absolute md:end-0 md:top-full md:mt-2 md:w-64">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <IconPencil size={14} className="text-slate-500 dark:text-slate-400" />{t.customDeckTitle}
                </p>
                <form className="space-y-2.5" noValidate onSubmit={e => { e.preventDefault(); applyCustomDeck(); }}>
                <input
                  ref={customInputRef}
                  type="text"
                  value={customCardsInput}
                  onChange={e => { setCustomCardsInput(limitCardInput(e.target.value)); setCustomCardsInvalid(false); }}
                  onPaste={e => pasteOneLine(e, ', ')}
                  placeholder={t.customCardsPlaceholder}
                  aria-label={t.customDeckTitle}
                  aria-invalid={customCardsInvalid}
                  aria-describedby={customCardsInvalid ? 'custom-cards-error' : 'custom-cards-hint'}
                  autoComplete="off"
                  autoFocus
                  className={`${FIELD} w-full h-10 px-3 rounded-lg text-base sm:text-sm ${customCardsInvalid ? 'border-red-400 dark:border-red-500/70' : FIELD_EDGE}`}
                />
                <div className="flex items-start justify-between gap-2">
                  {customCardsInvalid
                    ? <p id="custom-cards-error" role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{t.errCustomCardsMin}</p>
                    : <p id="custom-cards-hint" className="text-xs text-slate-500 dark:text-slate-400">{t.customCardsHint}</p>}
                  {/* Different cards so far; past 20 the rest are left out */}
                  <span aria-hidden="true" dir="ltr" className={`shrink-0 text-xs tabular-nums ${typedCardCount > MAX_CUSTOM_CARDS ? 'font-semibold text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>{typedCardCount}/{MAX_CUSTOM_CARDS}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomInput(false)}
                    className={`flex-1 h-10 md:h-9 rounded-lg text-sm font-medium ${OUTLINE_BTN}`}
                  >{t.btnCancel}</button>
                  <button type="submit" className="flex-1 h-10 md:h-9 rounded-lg text-sm font-semibold btn-primary text-white">{t.btnApply}</button>
                </div>
                </form>
              </div>
            )}
          </div>

          <button
            type="button"
            ref={chatButtonRef}
            onClick={toggleChat}
            className={`${HDR_BTN} relative w-10 sm:w-9 ${chatOpen ? ACTIVE_BTN : ''} ${!chatOpen && unreadChat > 0 ? 'animate-chat-bounce' : ''}`}
            aria-label={!chatOpen && unreadChat > 0 ? `${t.chatTitle} (${unreadChat})` : t.chatTitle}
            aria-expanded={chatOpen}
            title={t.chatTitle}
          >
            <IconChat size={17} />
            {!chatOpen && unreadChat > 0 && (
              <span aria-hidden className="absolute -top-1.5 -end-1.5 min-w-4.5 h-4.5 px-1 rounded-full bg-accent-600 dark:bg-accent-550 text-white text-[11px] leading-none font-bold flex items-center justify-center border-2 border-white dark:border-slate-900">{unreadChat > 9 ? '9+' : unreadChat}</span>
            )}
          </button>
          <button type="button" onClick={onOpenProfile}
            className={`${HDR_BTN} hidden sm:flex gap-1.5 ps-1 pe-2.5`}
            title={`${t.settingsTitle}: ${user.name}`}
          >
            {/* Named by its text ("Profile: <name>", the name being what shows), so voice control matches it. */}
            <span className="sr-only">{t.settingsTitle}: </span>
            <span aria-hidden className="contents"><Avatar p={{ id: user.id, name: user.name, avatar: user.avatar }} size="xs" /></span>
            <span dir="auto" className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-20">{user.name}</span>
          </button>
          <RoomMoreMenu
            userName={user.name}
            avatar={<Avatar p={{ id: user.id, name: user.name, avatar: user.avatar }} size="sm" />}
            isSpectator={isMeSpectator}
            onToggleSpectator={() => roomAction('spectator', { spectator: !isMeSpectator })}
            deckType={deckType}
            deckOptions={deckOptions}
            canChangeDeck={canChangeDeck}
            onPickDeck={pickDeck}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onOpenProfile={onOpenProfile}
            onOpen={() => { setShowShare(false); setShowDeckPicker(false); setShowCustomInput(false); onMenuOpen(); }}
            isHost={isCreator}
            settings={settings}
            onChangeSetting={changeSetting}
            onChangeCardBack={back => { void roomAction('settings', { cardBack: back }); }}
            onPresent={onPresent}
            onChangeIssueUrl={changeIssueUrl}
            onIssueUrlRefused={() => flashActionError(t.issueUrlInvalid, 5000)}
            onShowShortcuts={onShowShortcuts}
            anonymousLocked={Boolean(room.settings?.anonymous) && Object.keys(room.votes ?? {}).length > 0}
            kept={Boolean(room.kept)}
            canKeep={!room.kept || Boolean(room.isOwner)}
            onToggleKept={toggleKept}
            onCopyOwnerLink={room.kept && room.isOwner ? () => copyOwnerLink(roomId) : null}
          />
        </div>
      </div>
    </header>
  );
}
