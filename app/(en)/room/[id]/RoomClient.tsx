'use client';

import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { nameSkeleton } from '@/lib/confusables';
import { roundView, sessionStats } from '@/lib/room/stats';
import { compareRounds, referenceStories } from '@/lib/room/insights';
import { ownerKeyFor, rememberOwnedRoom, forgetOwnedRoom } from '@/lib/ownedRooms';
import { useLanguage } from '@/app/LanguageProvider';
import { IconCoffee, IconLayers, IconUsers, IconBell } from '@/app/icons';
import { primeAudio } from '@/lib/sounds';
import type { MenuSettings } from './RoomMoreMenu';
import { ROOM_TEXT } from './roomText';
import { useFocusTrap } from '@/app/useFocusTrap';
import { IconAlert } from './roomIcons';
import { Pip } from './cards';
import { OUTLINE_BTN, ZH_EYEBROWS } from './styles';
import { readSetting, storeSetting, enterFullscreen, leaveFullscreen } from './browser';
import { type ReactionLayerHandle, ReactionLayer } from './Reactions';
import { SharedTimer } from './SharedTimer';
import { DEFAULT_SETTINGS } from './shared';
import { deckLabelFor } from './decks';
import { useRoomSession } from './useRoomSession';
import { useSoundSetting, useChimes } from './useRoomSounds';
import { useRoomShortcuts } from './useRoomShortcuts';
import { useTabTitle } from './useTabTitle';
import { RoomSplash, RoomClosedScreen, JoinForm, RoomGoneScreen, RoomConnecting } from './JoinScreens';
import { RoomHeader } from './RoomHeader';
import { StoryPanel } from './StoryPanel';
import { Seats } from './Seats';
import { RoundResult } from './RoundResult';
import { RoundActions } from './RoundActions';
import { Hand } from './Hand';
import './room.css';

// Opened rarely, or not there until a round is done: loaded when first shown, not with the room.
const SettingsModal = dynamic(() => import('./SettingsModal').then(m => m.SettingsModal));
const ChatPanel = dynamic(() => import('./ChatPanel').then(m => m.ChatPanel));
const Dashboard = dynamic(() => import('./SessionPanel').then(m => m.Dashboard));
const History = dynamic(() => import('./SessionPanel').then(m => m.History));
const ReferenceStories = dynamic(() => import('./ReferenceStories').then(m => m.ReferenceStories));
const ShortcutsDialog = dynamic(() => import('./ShortcutsDialog').then(m => m.ShortcutsDialog));
const ConfirmDialog = dynamic(() => import('@/app/ConfirmDialog').then(m => m.ConfirmDialog));

/**
 * The room page. The session (joining, the stream, sending actions) lives in
 * useRoomSession; each part of the screen is a component of its own beside
 * this file. What stays here is the round itself (our vote, the countdown,
 * the final estimate), the popovers that close one another, and the layout.
 */
export default function RoomClient({ roomId, roomName }: {
  roomId: string;
  /** The room's name, for the join screen (the room itself comes with the join). */
  roomName?: string;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const { soundOn, soundOnRef, toggleSound } = useSoundSetting();
  const chatOpenRef = useRef(false);
  // Reactions fly in their own layer (see ReactionLayer).
  const reactionLayerRef = useRef<ReactionLayerHandle>(null);
  const {
    room, user, roomGone, kicked, bootstrapped,
    joining, joinError, joinClosed, joinDefaults, joinWith,
    sseStatus, clockOffset, chatMessages, unreadChat, setUnreadChat,
    countdown, setCountdown, shake, nudgeToast, deckToast, tabNudged, setTabNudged,
    nameClashNote, dismissNameClash, saveProfileChange,
    actionError, flashActionError, reportRefusal, notSaved, quietIfStale, roomAction,
  } = useRoomSession({ roomId, soundOnRef, chatOpenRef, reactionLayerRef });
  const [showSettings, setShowSettings] = useState(false);
  // Optimistic vote: reflect the click instantly; `undefined` = defer to server state,
  // `null` = optimistically un-voted, string = optimistically that card.
  const [pendingVote, setPendingVote] = useState<string | null | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);
  // The chat panel is loaded when first opened, then stays (it keeps what is being typed).
  const [chatUsed, setChatUsed] = useState(false);
  // The final estimate picked for the round shown (keyed by round, so a new round starts unpicked).
  const [finalPick, setFinalPick] = useState<{ round: string; value: string } | null>(null);
  // First visit to a room: a one-line hint, until dismissed once.
  const [showHint, setShowHint] = useState(false);
  // "Really stop keeping the room?" is open.
  const [confirmUnkeep, setConfirmUnkeep] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from storage after mount
    if (readSetting('scrumPoker_roomHintSeen') !== '1') setShowHint(true);
  }, []);
  // Whose emoji picker is open ('room', a participant id, or none).
  const [reactPicker, setReactPicker] = useState<string | null>(null);
  // The final-estimate picker shows the whole deck for this round.
  const [finalMoreRound, setFinalMoreRound] = useState<string | null>(null);
  const [showTimerMenu, setShowTimerMenu] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  // The presentation view, for a shared screen or the meeting room's TV: the table and the result, larger, without our hand.
  const [presenting, setPresenting] = useState(false);
  function present() {
    setPresenting(true);
    setChatOpen(false);
    chatOpenRef.current = false;
    enterFullscreen();
  }
  function stopPresenting() {
    setPresenting(false);
    leaveFullscreen();
  }
  // Leaving full screen (Escape) leaves the view too.
  useEffect(() => {
    if (!presenting) return;
    function onChange() { if (!document.fullscreenElement) setPresenting(false); }
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [presenting]);
  const chatButtonRef = useRef<HTMLButtonElement | null>(null);

  async function vote(card: string) {
    primeAudio(); // resume audio context from within this user gesture
    setPendingVote(card); // optimistic — highlight instantly
    await roomAction('vote', { userId: user?.id, card });
    // The response (or a failure) is now applied to `room`; drop the optimistic
    // override so it can never linger into the next round.
    setPendingVote(undefined);
  }
  async function unvote() {
    setPendingVote(null); // optimistic — deselect instantly
    await roomAction('vote', { userId: user?.id });
    setPendingVote(undefined);
  }
  // Every screen asks at the end of the countdown and one is enough: only a failure on our side is news.
  async function reveal() { await roomAction('reveal', { userId: user?.id }, 0, 'POST', undefined, (status, code) => { if (code === 'server_error') reportRefusal(status, code); }); }

  /** Keep the room (this browser remembers its owner key) or stop keeping it. */
  async function toggleKept() {
    if (!room) return;
    // The owner link stops working for good: ask first.
    if (room.kept) { setConfirmUnkeep(true); return; }
    await roomAction('keep', { kept: true }, 0, 'POST', data => {
      if (typeof data.ownerKey === 'string') rememberOwnedRoom({ id: roomId, name: room.name, key: data.ownerKey });
    }, (status, code) => { if (code === 'kept_full') flashActionError(t.keepFull, 5000); else reportRefusal(status, code); });
  }
  async function stopKeeping() {
    setConfirmUnkeep(false);
    if (await roomAction('keep', { kept: false, ownerKey: ownerKeyFor(roomId) })) forgetOwnedRoom(roomId);
  }
  /** Identifies the round on screen (the history grows by one per finished round). */
  const roundKey = room ? `${room.history.length}:${room.currentItem}` : '';

  async function reset(final: string | null) {
    // fromItem: a double click (or two people at once) starts one round only.
    // final: the estimate the team settled on, recorded with the round.
    await roomAction('reset', { fromItem: room?.currentItem ?? '', ...(final ? { final } : {}) }, 0, 'POST', undefined, quietIfStale);
  }
  async function react(emoji: string, targetId: string | null) {
    setReactPicker(null);
    await roomAction('react', targetId ? { emoji, targetId } : { emoji });
  }
  function setTimerLimit(ms: number) {
    setShowTimerMenu(false);
    void roomAction('timer', { action: 'limit', ms });
  }
  function dismissHint() {
    setShowHint(false);
    storeSetting('scrumPoker_roomHintSeen', '1');
  }

  const revealNow = useEffectEvent(() => { void reveal(); });
  useEffect(() => {
    if (countdown === null) return;
    // The countdown is a timer: each tick sets the next.
    if (countdown === 0) { setCountdown(null); revealNow(); return; }
    const t = setTimeout(() => setCountdown(c => (c ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, setCountdown]);

  // Drop the optimistic vote override once the server agrees, or the round moved on.
  useEffect(() => {
    if (pendingVote === undefined) return;
    const serverVote = (user && room?.votes) ? (room.votes[user.id] ?? null) : null;
    if (serverVote === pendingVote || room?.revealed || room?.locked) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- follows the server state that just arrived
      setPendingVote(undefined);
    }
  }, [room, user, pendingVote]);

  async function startReveal() {
    if (await roomAction('lock', {}, 0, 'POST', undefined, quietIfStale)) setCountdown(3);
  }

  // Dashboard analytics — expensive, recompute only when history changes
  const dashboard = useMemo(() => sessionStats(room?.history ?? []), [room?.history]);

  // Memoized derived values — avoid re-computing on unrelated state changes
  const derived = useMemo(() => (room && user ? roundView(room, user.id) : null), [room, user]);

  // Earlier stories by their estimate, to compare the one on the table with.
  const references = room && derived ? referenceStories(room.history, derived.cards) : null;
  // After a re-vote: this vote against the one before.
  const comparison = room?.revealed && room.previous && derived
    ? compareRounds(room.previous, derived.voteRecord, derived.cards, derived.anonymous)
    : null;

  useChimes(room, derived, soundOnRef);

  // The emoji picker and the timer menu close on a click elsewhere or Escape.
  const reactRef = useRef<HTMLDivElement>(null);
  const timerMenuRef = useRef<HTMLDivElement>(null);
  useFocusTrap(reactRef, reactPicker !== null, { trap: false });
  useFocusTrap(timerMenuRef, showTimerMenu, { trap: false });
  useEffect(() => {
    if (reactPicker === null && !showTimerMenu) return;
    function close() { setReactPicker(null); setShowTimerMenu(false); }
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') close(); }
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [reactPicker, showTimerMenu]);

  useRoomShortcuts({ room, derived, countdown, pendingVote, finalPick, roundKey, vote, unvote, startReveal, reset });
  useTabTitle(room, derived, tabNudged, setTabNudged);

  if (!user && !roomGone && joinClosed) return <RoomClosedScreen roomName={roomName} />;
  // Until the session has looked for a saved name (the server can't), the HTML holds both the
  // logo and the form, and a script that ran before them picked one (MARK_KNOWN_VISITOR, room.css).
  if (!user && !roomGone) return (
    <>
      {!bootstrapped && <div className="boot-known"><RoomSplash /></div>}
      <div className={bootstrapped ? undefined : 'boot-new'}>
        <JoinForm roomName={roomName} defaults={joinDefaults} joining={joining} joinError={joinError} onJoin={joinWith} />
      </div>
    </>
  );
  if (roomGone) return <RoomGoneScreen kicked={kicked} />;
  if (!user) return null;
  if (!room || !derived) return <RoomConnecting />;

  const { participants, isMeSpectator, myVote, votedCount, stats, cards, heroValue, finalOptions, deckFinals, canRun, lookalikes } = derived;
  const settings: MenuSettings = { ...DEFAULT_SETTINGS, ...room.settings };
  // The picker shows every card of the deck once someone asked for more.
  const shownFinals = finalMoreRound === roundKey ? deckFinals : finalOptions;
  // The final estimate shown as picked: the team's pick for this round, else the headline result.
  const chosenFinal = finalPick?.round === roundKey ? finalPick.value : heroValue;
  // Optimistic selection overlays server state for instant feedback.
  const effectiveVote = pendingVote === undefined ? myVote : (pendingVote ?? undefined);
  const effectiveVotedCount = votedCount + (Boolean(effectiveVote) === Boolean(myVote) ? 0 : (effectiveVote ? 1 : -1));
  // The reveal turns the seats' cards over one after another, all of them within 200ms.
  const flipStep = participants.length > 1 ? Math.min(40, 200 / (participants.length - 1)) : 0;
  const toggleChat = () => {
    setChatOpen(prev => { const next = !prev; chatOpenRef.current = next; return next; });
    setChatUsed(true);
    setUnreadChat(0);
  };
  /** Escape in the chat closes it, and the keyboard goes back to the chat button. */
  const closeChat = () => {
    setChatOpen(false);
    chatOpenRef.current = false;
    chatButtonRef.current?.focus();
  };
  /** The panel's own close button. */
  const hideChat = () => {
    setChatOpen(prev => { chatOpenRef.current = !prev; return !prev; });
  };
  const closePopovers = () => { setReactPicker(null); setShowTimerMenu(false); };

  return (
    <>
      {showSettings && (
        <SettingsModal user={user} others={participants.filter(p => p.id !== user.id)} onSave={saveProfileChange} onClose={() => setShowSettings(false)} />
      )}
      {showShortcuts && <ShortcutsDialog onClose={() => setShowShortcuts(false)} />}
      {confirmUnkeep && (
        <ConfirmDialog title={t.stopKeepingTitle} message={t.stopKeepingConfirm} confirmLabel={t.keptRoomsRemove} cancelLabel={t.btnCancel} closeLabel={rt.close}
          onConfirm={() => { void stopKeeping(); }} onCancel={() => setConfirmUnkeep(false)} />
      )}

      {/* Nudge toast */}
      {nudgeToast && (
        <div role="status" className="fixed top-[calc(env(safe-area-inset-top)+1rem)] left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-2rem)] px-4 py-2 rounded-lg glass-strong border border-amber-300 dark:border-amber-500/40 text-sm font-semibold text-amber-800 dark:text-amber-300 animate-pop-in flex items-center gap-2">
          <IconBell size={16} className="shrink-0" />
          {/* A long name wraps (anywhere, if it must) rather than pushing the message off the screen */}
          <span className="min-w-0 wrap-anywhere"><bdi>{nudgeToast}</bdi> {t.nudgedYou}</span>
        </div>
      )}

      <div data-card-back={settings.cardBack} data-present={presenting || undefined} className={`min-h-screen flex flex-col ${ZH_EYEBROWS} ${shake ? 'animate-shake' : ''}`}>
        {/* The bar and what the room has to say stay in view while the page scrolls (a lost connection
            mustn't go unseen halfway down a full table). Above the chat panel and the room's own
            popovers: the bar's menus (More is a tall one) open over them. */}
        <div className="sticky top-0 z-[55]">
          <RoomHeader roomId={roomId} room={room} user={user} view={derived} settings={settings}
            chatOpen={chatOpen} unreadChat={unreadChat} chatButtonRef={chatButtonRef} toggleChat={toggleChat}
            soundOn={soundOn} toggleSound={toggleSound} toggleKept={toggleKept}
            onOpenProfile={() => setShowSettings(true)} onShowShortcuts={() => setShowShortcuts(true)} onPresent={present} onMenuOpen={closePopovers}
            roomAction={roomAction} flashActionError={flashActionError} reportRefusal={reportRefusal} notSaved={notSaved} />

          {sseStatus === 'reconnecting' && (
            <div role="status" className="bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-sm font-medium text-center py-1.5 px-3 animate-pop-in flex items-center justify-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {t.sseReconnecting}
            </div>
          )}
          {actionError && (
            <div role="alert" className="bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 text-sm font-medium text-center py-1.5 px-3 animate-pop-in flex items-center justify-center gap-2">
              <IconAlert size={15} className="shrink-0" /> {actionError}
            </div>
          )}
          {deckToast && (
            <div role="status" className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium text-center py-1.5 px-3 animate-pop-in flex items-center justify-center gap-2">
              <IconLayers size={15} className="shrink-0" /> <span>{t.deckChangedTo} <strong>{deckLabelFor(t, deckToast)}</strong></span>
            </div>
          )}
        </div>

        {/* With the chat open on wide screens the column moves aside, so the panel covers no results */}
        <main className={`flex-1 w-full px-3 py-4 ${chatOpen ? 'lg:pe-[19.5rem]' : ''}`}>

          <div className="pc-stage max-w-4xl mx-auto space-y-3">

            <StoryPanel room={room} canRun={canRun} canVote={!isMeSpectator} cards={cards} issueUrl={settings.issueUrl}
              roomAction={roomAction} notSaved={notSaved} quietIfStale={quietIfStale} flashActionError={flashActionError}
              // Shared timer: how long this story has been discussed, or a countdown
              timer={
                <SharedTimer
                  startedAt={room.timerStartedAt ?? null}
                  accumMs={room.timerAccumMs ?? 0}
                  limitMs={room.timerLimitMs ?? null}
                  clockOffset={clockOffset}
                  roundKey={roundKey}
                  canRun={canRun}
                  soundOn={soundOn}
                  menuOpen={showTimerMenu}
                  menuRef={timerMenuRef}
                  onToggleMenu={() => { setReactPicker(null); setShowTimerMenu(m => !m); }}
                  onPickLimit={setTimerLimit}
                  onAction={action => { void roomAction('timer', { action }); }}
                />
              } />

            {/* First visit: how a round works, in one line */}
            {showHint && !presenting && (
              <div role="note" className="flex items-center gap-3 rounded-xl px-4 py-2.5 bg-accent-50/70 dark:bg-accent-500/10 border border-accent-100 dark:border-accent-500/25 text-sm text-slate-700 dark:text-slate-200 animate-pop-in">
                <Pip className="shrink-0 w-3 h-3.5 text-accent-500 dark:text-accent-400" />
                <span className="flex-1">{t.roomHint}</span>
                <button type="button" onClick={dismissHint} className={`shrink-0 h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold ${OUTLINE_BTN}`}>
                  {t.roomHintDismiss}
                </button>
              </div>
            )}

            {/* Joined with a name that reads like someone else's: said once, never in the way */}
            {nameClashNote !== null && nameClashNote === nameSkeleton(user.name) && lookalikes.has(user.id) && (
              <div role="note" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-4 py-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 text-sm text-amber-900 dark:text-amber-100 animate-pop-in">
                <IconUsers size={16} className="shrink-0" />
                <span className="flex-1 min-w-48">{t.nameInUseRoom}</span>
                <span className="flex flex-wrap gap-2 ms-auto">
                  <button type="button" onClick={() => setShowSettings(true)} className="shrink-0 h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/25 hover:bg-amber-100/60 dark:hover:bg-slate-800">
                    {t.nameChange}
                  </button>
                  <button type="button" onClick={dismissNameClash} className="shrink-0 h-10 sm:h-8 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/25 hover:bg-amber-100/60 dark:hover:bg-slate-800">
                    {t.roomHintDismiss}
                  </button>
                </span>
              </div>
            )}

            {/* One column at every width (no jump once the first round is done):
                the round, then the session so far. */}
            <div className="space-y-3">
              <div className="space-y-3 min-w-0">
                <div className="glass rounded-xl p-3 sm:p-4 overflow-visible relative">
                  <Seats room={room} user={user} view={derived} reactionsOn={settings.reactions}
                    effectiveVote={effectiveVote} effectiveVotedCount={effectiveVotedCount} countdown={countdown} flipStep={flipStep}
                    reactPicker={reactPicker} setReactPicker={setReactPicker} setShowTimerMenu={setShowTimerMenu} reactRef={reactRef} react={react}
                    roomAction={roomAction} />
                  {stats && (
                    <RoundResult view={derived} stats={stats} flipStep={flipStep} roundKey={roundKey} comparison={comparison}
                      shownFinals={shownFinals} chosenFinal={chosenFinal} setFinalPick={setFinalPick} setFinalMoreRound={setFinalMoreRound} />
                  )}
                  {/* Reactions in flight, over the seats and the table */}
                  <ReactionLayer ref={reactionLayerRef} participants={room.participants} />
                </div>

                <RoundActions room={room} view={derived} countdown={countdown} chosenFinal={chosenFinal} reactionsOn={settings.reactions}
                  reactPicker={reactPicker} setReactPicker={setReactPicker} setShowTimerMenu={setShowTimerMenu} reactRef={reactRef} react={react}
                  startReveal={startReveal} reset={reset} roomAction={roomAction} quietIfStale={quietIfStale} />

                {/* ── Spectator hint ── */}
                {!room.revealed && isMeSpectator && (
                  <div className="glass rounded-xl p-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
                    <span className="text-sm text-amber-800 dark:text-amber-300 font-medium inline-flex items-center gap-2"><IconCoffee size={16} className="shrink-0" /> {t.specWatching}</span>
                    <button
                      type="button"
                      onClick={() => roomAction('spectator', { spectator: false })}
                      className="h-10 sm:h-9 px-3.5 rounded-lg text-sm font-semibold border border-amber-400/70 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/25 transition-colors"
                    >
                      {t.specComeBack}
                    </button>
                  </div>
                )}

                {!room.revealed && !isMeSpectator && !presenting && (
                  <Hand room={room} cards={cards} effectiveVote={effectiveVote} countdown={countdown} vote={vote} unvote={unvote}>
                    {references && room.history.length > 0 && (
                      <ReferenceStories references={references} cards={cards} picked={effectiveVote} issueUrl={settings.issueUrl} />
                    )}
                  </Hand>
                )}
              </div>

              {/* The session so far */}
              <div className={`space-y-3 min-w-0 ${presenting ? 'hidden' : ''}`}>
                {dashboard && <Dashboard dashboard={dashboard} history={room.history} />}
                {room.history.length > 0 && <History room={room} canRun={canRun} issueUrl={settings.issueUrl} roomAction={roomAction} onKeep={derived.isCreator && !room.kept ? toggleKept : undefined} />}
              </div>
            </div>
          </div>
        </main>

        {presenting && (
          <button type="button" onClick={stopPresenting}
            className="fixed z-[56] bottom-[calc(env(safe-area-inset-bottom)+1rem)] end-4 h-10 px-3.5 rounded-lg glass-strong text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-slate-50">
            {t.presentExit}
          </button>
        )}

        {chatUsed && <ChatPanel open={chatOpen} chatMessages={chatMessages} participants={room.participants} user={user}
          onEscape={closeChat} onHide={hideChat} roomAction={roomAction} notSaved={notSaved} />}
      </div>
    </>
  );
}
