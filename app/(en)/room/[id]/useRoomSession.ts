'use client';

import { useCallback, useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import type { Room, DeckType, ChatMessage } from '@/lib/store';
import { nameSkeleton } from '@/lib/confusables';
import { REACTIONS } from '@/lib/limits';
import { browserId, newBrowserId } from '@/lib/browserId';
import { ownerKeyFor, rememberOwnedRoom, forgetOwnedRoom, takeOwnerKeyFromUrl } from '@/lib/ownedRooms';
import { useLanguage } from '@/app/LanguageProvider';
import { playNudge } from '@/lib/sounds';
import { parseJson, rememberRecentRoom, saveProfile, loadProfile, registerTab, deregisterTab, roomCheck, callRoomApi, sendJoin } from './browser';
import type { Reaction, ReactionLayerHandle } from './Reactions';
import type { LocalUser, JoinResult } from './shared';

/** Hears that the server refused an action: the HTTP status and the answer's code. */
export type Refusal = (status: number, code: unknown) => void;
/** Send an action to the room (see `roomAction` below); true when the server took it. */
export type RoomAction = (path: string, body: Record<string, unknown>, attempt?: number, method?: 'POST' | 'PATCH' | 'DELETE', onOk?: (data: Record<string, unknown>) => void, onRefused?: Refusal) => Promise<boolean>;

/**
 * This browser's place in a room: joining (and joining again after a long
 * absence), the event stream with its reconnects, the page lifecycle, and
 * the one way actions are sent. Everything the stream brings is kept here;
 * what the screen does with it is the components' business.
 */
export function useRoomSession({ roomId, soundOnRef, chatOpenRef, reactionLayerRef }: {
  roomId: string;
  /** Whether sounds are on (a nudge buzzes). */
  soundOnRef: RefObject<boolean>;
  /** Whether the chat is open (a message then isn't counted as unread). */
  chatOpenRef: RefObject<boolean>;
  /** Where reactions fly. */
  reactionLayerRef: RefObject<ReactionLayerHandle | null>;
}) {
  const { t } = useLanguage();
  const [room, setRoom] = useState<Room | null>(null);
  const [roomGone, setRoomGone] = useState(false);
  const [kicked, setKicked] = useState(false);
  // Set when the host kicks us — stops this session from silently auto-rejoining.
  const kickedRef = useRef(false);
  const [user, setUser] = useState<LocalUser | null>(null);
  const [joining, setJoining] = useState(false);
  // Why joining failed, as a kind: its text follows the language (picked in the browser, maybe after the failure).
  const [joinError, setJoinError] = useState<JoinResult | 'offline' | null>(null);
  // The room is closed to new people: the join screen says so instead of offering the form.
  const [joinClosed, setJoinClosed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shake, setShake] = useState(false);
  const [nudgeToast, setNudgeToast] = useState<string | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nudgeToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  // We joined with a name that reads like someone else's (its skeleton), until dismissed.
  const [nameClashNote, setNameClashNote] = useState<string | null>(null);
  const clashDismissedRef = useRef<string | null>(null);
  const [deckToast, setDeckToast] = useState<DeckType | null>(null);
  const prevDeckTypeRef = useRef<DeckType | null>(null);
  const deckToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sseStatus, setSseStatus] = useState<'connected' | 'reconnecting'>('connected');
  const [actionError, setActionError] = useState<string | null>(null);
  const actionErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [unreadChat, setUnreadChat] = useState(0);
  // We were nudged while the tab was in the background (its title then says so).
  const [tabNudged, setTabNudged] = useState(false);
  // What the join form starts with: the name we tried, when joining with it failed.
  const [joinDefaults, setJoinDefaults] = useState({ name: '', avatar: '' });
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recentRoomsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const userRef = useRef<LocalUser | null>(null);
  const sseRetryCount = useRef(0);
  // The join flow must run exactly once (React runs effects twice in development).
  const joinStartedRef = useRef(false);
  const teardownRef = useRef<(() => void) | null>(null);
  // Set once the join flow has decided between auto-join and the join form,
  // so returning users don't see the form flash (and submit it twice).
  const [bootstrapped, setBootstrapped] = useState(false);
  // Newest room version applied: snapshots arrive over the stream and in action
  // responses, on different connections, so an older one can arrive later.
  const roomVersionRef = useRef(0);
  // Server clock minus ours, for the shared timer (started at server time).
  const [clockOffset, setClockOffset] = useState(0);
  // The owner key from the owner link, until the server says whether it is
  // this room's (only then is it remembered: a forged link can't replace ours).
  const ownerCandidateRef = useRef<string | null>(null);
  // The latest joinServer / registerTab, for callbacks created earlier.
  const joinRef = useRef<(u: LocalUser) => Promise<JoinResult>>(async () => 'error');
  const registerTabRef = useRef<((uid: string) => void) | null>(null);
  // connectSSE, for its own reconnect path (it can't name itself while being defined).
  const connectSSERef = useRef<() => void>(() => {});

  /**
   * Apply a room snapshot unless a newer one is already shown. Snapshots
   * leave out the round history, the queue and the votes cast ahead when they haven't changed;
   * keep ours then.
   */
  const applyRoom = useCallback((next: Room): boolean => {
    if ((next.version ?? 0) < roomVersionRef.current) return false;
    roomVersionRef.current = next.version ?? 0;
    // Only a real change: every snapshot measures it a few milliseconds apart, and each new value restarts the timer's tick.
    if (typeof next.serverNow === 'number') {
      const offset = next.serverNow - Date.now();
      setClockOffset(prev => (Math.abs(prev - offset) < 50 ? prev : offset));
    }
    setRoom(prev => ({ ...next, history: next.history ?? prev?.history ?? [], queue: next.queue ?? prev?.queue ?? [], early: next.early ?? prev?.early }));
    return true;
  }, []);

  /** The host removed us: stop everything that would bring us back. */
  const markKicked = useCallback(() => {
    kickedRef.current = true;
    eventSourceRef.current?.close();
    if (reconnectTimer.current) { clearTimeout(reconnectTimer.current); reconnectTimer.current = null; }
    setRoom(null);
    setKicked(true);
    setRoomGone(true);
  }, []);

  const connectSSE = useCallback(() => {
    if (reconnectTimer.current) { clearTimeout(reconnectTimer.current); reconnectTimer.current = null; }
    eventSourceRef.current?.close();
    if (kickedRef.current) return;

    const es = new EventSource(`/api/rooms/${roomId}/events`, { withCredentials: true });
    es.onopen = () => { setSseStatus('connected'); sseRetryCount.current = 0; };
    es.onmessage = e => {
      const newRoom = parseJson<Room>(e.data);
      if (!newRoom || !applyRoom(newRoom)) return;
      setRoomGone(false);
      // Toast when someone changes the deck
      if (prevDeckTypeRef.current && prevDeckTypeRef.current !== newRoom.deckType) {
        setDeckToast(newRoom.deckType as DeckType);
        if (deckToastTimerRef.current) clearTimeout(deckToastTimerRef.current);
        deckToastTimerRef.current = setTimeout(() => setDeckToast(null), 3500);
      }
      prevDeckTypeRef.current = newRoom.deckType as DeckType;
      // Save to recent rooms — debounced to avoid hammering localStorage on every SSE msg
      if (!recentRoomsTimerRef.current) {
        recentRoomsTimerRef.current = setTimeout(() => {
          recentRoomsTimerRef.current = null;
          rememberRecentRoom(newRoom);
        }, 5000);
      }
      // If room is locked but not revealed, auto-start countdown for this client
      // Handles: user who started reveal left mid-countdown, or new user joined during countdown
      if (newRoom.locked && !newRoom.revealed) {
        setCountdown(prev => prev ?? 3);
      }
      // If room is revealed or unlocked, clear any running countdown
      if (newRoom.revealed || !newRoom.locked) {
        setCountdown(null);
      }
      // Sync profile if changed from another tab
      const me = userRef.current;
      const serverMe = me ? newRoom.participants[me.id] : undefined;
      if (me && serverMe && (serverMe.name !== me.name || serverMe.avatar !== me.avatar)) {
        const synced: LocalUser = { ...me, name: serverMe.name, avatar: serverMe.avatar };
        userRef.current = synced;
        setUser(synced);
        saveProfile(synced);
      }
    };
    es.onerror = () => {
      es.close();
      if (kickedRef.current) return;
      setSseStatus('reconnecting');
      sseRetryCount.current += 1;
      // Backoff: 2s, 4s, 6s … up to 15s, for as long as it takes. Only a
      // missing room ends it; a deploy, a 5xx or being offline doesn't.
      const delay = Math.min(2000 * sseRetryCount.current, 15000);
      reconnectTimer.current = setTimeout(() => { void reconnect(); }, delay);
    };
    // The server is being replaced (a deploy): reconnect right away, with a
    // little jitter so a full room doesn't arrive at the new one all at once.
    es.addEventListener('reconnect', () => {
      es.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      reconnectTimer.current = setTimeout(() => { void reconnect(); }, 300 + Math.random() * 1200);
    });
    es.addEventListener('chat-history', (e: MessageEvent) => {
      const history = parseJson<ChatMessage[]>(e.data);
      if (history) setChatMessages(history);
    });
    es.addEventListener('chat', (e: MessageEvent) => {
      const msg = parseJson<ChatMessage>(e.data);
      if (!msg) return;
      setChatMessages(prev => {
        const next = [...prev, msg];
        return next.length > 30 ? next.slice(-30) : next;
      });
      // Increment unread if chat is closed and message is from someone else
      const me = userRef.current;
      if (msg.userId !== me?.id && !chatOpenRef.current) {
        setUnreadChat(c => c + 1);
      }
    });
    es.addEventListener('kick', (e: MessageEvent) => {
      const kicked = parseJson<{ userId: string }>(e.data);
      const me = userRef.current;
      if (me && kicked?.userId === me.id) markKicked();
    });
    es.addEventListener('nudge', (e: MessageEvent) => {
      const nudged = parseJson<{ fromName: string; targetId: string }>(e.data);
      const me = userRef.current;
      if (nudged && me && nudged.targetId === me.id) {
        const { fromName } = nudged;
        // Shake the screen + short buzz, MSN-style.
        if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
        setShake(true);
        shakeTimerRef.current = setTimeout(() => setShake(false), 650);
        if (soundOnRef.current) playNudge();
        setNudgeToast(fromName);
        if (nudgeToastTimerRef.current) clearTimeout(nudgeToastTimerRef.current);
        nudgeToastTimerRef.current = setTimeout(() => setNudgeToast(null), 2500);
        if (document.hidden) setTabNudged(true);
      }
    });
    // Reactions are never stored: shown for a moment, then gone.
    es.addEventListener('reaction', (e: MessageEvent) => {
      const r = parseJson<Reaction>(e.data);
      if (!r || !(REACTIONS as readonly string[]).includes(r.emoji)) return;
      reactionLayerRef.current?.add({ emoji: r.emoji, targetId: r.targetId ?? null, fromId: r.fromId });
    });
    eventSourceRef.current = es;

    /**
     * Before opening the stream again, find out why it closed. The stream is
     * only for participants, so someone dropped after a long absence (a phone
     * in the background) joins again first.
     */
    async function reconnect() {
      if (!mountedRef.current || kickedRef.current) return;
      const status = await roomCheck(roomId);
      if (!mountedRef.current) return;
      if (status === 'gone') { setRoomGone(true); return; }
      const me = userRef.current;
      if (status === 'outsider' && me) {
        const result = await joinRef.current(me).catch(() => 'error' as const);
        if (!mountedRef.current) return;
        if (result === 'kicked') { markKicked(); return; }
        if (result === 'not_found') { setRoomGone(true); return; }
      }
      // Offline or unsure: try the stream anyway, it backs off.
      connectSSERef.current();
    }
  }, [roomId, applyRoom, markKicked, soundOnRef, chatOpenRef, reactionLayerRef]);
  useEffect(() => { connectSSERef.current = connectSSE; }, [connectSSE]);

  // Mount-only lifecycle: tear down listeners/SSE on unmount.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      joinStartedRef.current = false; // StrictMode re-mount runs the join again
      teardownRef.current?.();
      teardownRef.current = null;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      eventSourceRef.current?.close();
      // Don't send leave on unmount — SPA navigation (e.g. to /pricing) would
      // remove the user from the room. Instead, rely on:
      // 1. pagehide handler for real tab close / full navigation
      // 2. SSE disconnect grace period (90s) for server-side cleanup
    };
  }, []);

  /**
   * One join request, with this owner key or none. The answer is the room:
   * shown at once, not one stream message later. `keyValid` says whether the
   * key was this room's (only when one was sent and the seat was taken).
   */
  async function postJoin(u: LocalUser, ownerKey: string | null): Promise<{ result: JoinResult | 'identity_in_use'; keyValid?: boolean; name?: string }> {
    const res = await sendJoin(roomId, u, ownerKey);
    if (res.ok) {
      const joined = await res.json().catch(() => null) as (Room & { ownerKeyValid?: boolean }) | null;
      if (!joined) return { result: 'ok' };
      const { ownerKeyValid, ...joinedRoom } = joined;
      applyRoom(joinedRoom);
      // Someone here already reads as this name: said once in the room (not on a rename, the profile said it).
      const mine = nameSkeleton(u.name);
      const clash = Object.values(joinedRoom.participants ?? {}).some(p => p.id !== u.id && nameSkeleton(p.name) === mine);
      setNameClashNote(clash && mine !== clashDismissedRef.current ? mine : null);
      return { result: 'ok', keyValid: ownerKey ? (ownerKeyValid ?? Boolean(joined.isOwner)) : undefined, name: joined.name };
    }
    const code = (await res.json().catch(() => null))?.code;
    if (res.status === 409 && code === 'identity_in_use') return { result: 'identity_in_use' };
    if (res.status === 404) return { result: 'not_found' };
    if (res.status === 429) return { result: 'rate_limited' };
    if (code === 'kicked') return { result: 'kicked' };
    if (code === 'room_full') return { result: 'full' };
    if (code === 'room_closed') return { result: 'closed' };
    return { result: 'error' };
  }

  /**
   * Take the seat. The owner key makes us the host: the one from the owner
   * link if we came through one, else the one this browser keeps. A key is
   * remembered only once the server took it: a refused link key is dropped
   * (and we join once more with ours, if we have one), a refused key of ours
   * is forgotten (the room was let go, or kept anew by someone else).
   */
  async function takeSeat(u: LocalUser): Promise<JoinResult | 'identity_in_use'> {
    const fromLink = ownerCandidateRef.current;
    const ours = ownerKeyFor(roomId);
    const key = fromLink ?? ours;
    const first = await postJoin(u, key);
    if (first.keyValid === undefined || !key) return first.result;
    ownerCandidateRef.current = null;
    if (first.keyValid) {
      rememberOwnedRoom({ id: roomId, name: first.name ?? roomId, key });
      return first.result;
    }
    if (!fromLink) { forgetOwnedRoom(roomId); return first.result; }
    if (!ours || ours === fromLink) return first.result;
    const again = await postJoin(u, ours);
    if (again.keyValid) rememberOwnedRoom({ id: roomId, name: again.name ?? roomId, key: ours });
    else if (again.keyValid === false) forgetOwnedRoom(roomId);
    return again.result;
  }

  async function joinServer(u: LocalUser): Promise<JoinResult> {
    userRef.current = u;
    const result = await takeSeat(u);
    // This guest ID is claimed by someone else in the room (or our room
    // cookie expired). Regenerate a fresh guest identity and retry once.
    if (result === 'identity_in_use') {
      const fresh: LocalUser = { ...u, id: newBrowserId() };
      userRef.current = fresh;
      setUser(fresh);
      const retry = await takeSeat(fresh);
      return retry === 'identity_in_use' ? 'error' : retry;
    }
    return result;
  }
  useEffect(() => { joinRef.current = joinServer; });

  // The join flow: auto-join with the saved name (or show the form), and the
  // page lifecycle listeners. An effect event, so it sees the current helpers
  // while the effect below decides when it runs: once.
  const startSession = useEffectEvent(() => {
    // Opened through the owner link: join with its key (kept only if the server takes it).
    // Taking it empties the address bar and storage, so a second run (React's
    // development double run) finds nothing: that mustn't drop the key.
    const fromUrl = takeOwnerKeyFromUrl(roomId);
    if (fromUrl) ownerCandidateRef.current = fromUrl;
    const uid = browserId();
    const saved = loadProfile();
    const name = saved?.name ?? '';
    const avatar = saved?.avatar ?? '';

    // Register this tab for multi-tab tracking
    const tabId = crypto.randomUUID();
    registerTabRef.current = (id: string) => registerTab(roomId, id, tabId);
    (async () => {
      if (name) {
        const u: LocalUser = { id: uid, name, avatar };
        userRef.current = u;
        setUser(u);
        setBootstrapped(true);
        const result = await joinServer(u).catch(() => 'offline' as const);
        if (!mountedRef.current) return;
        if (result === 'kicked') { markKicked(); return; }
        if (result !== 'ok') {
          setJoinError(result);
          setJoinClosed(result === 'closed');
          // The form, filled in with the name we tried (the room may have room again in a moment).
          setJoinDefaults({ name, avatar });
          setUser(null);
          return;
        }
        registerTab(roomId, userRef.current?.id ?? uid, tabId);
        if (mountedRef.current) connectSSE();
      } else {
        // No saved name: show the join form. SSE needs the room cookie, so
        // connecting before joining would only produce 401 retries.
        setBootstrapped(true);
      }
    })();

    // Leave on tab close / navigation away
    let leaveSent = false;
    let reconnectingFromBfcache = false;
    function handleLeave(e: PageTransitionEvent) {
      // Don't leave if page is entering bfcache — we'll come back
      if (e.persisted) return;
      if (leaveSent) return;
      const u = userRef.current;
      if (!u) return;
      const isLastTab = deregisterTab(roomId, u.id, tabId);
      if (!isLastTab) return; // other tabs still open, don't leave
      leaveSent = true;
      // Cookie-based auth; empty body
      navigator.sendBeacon(`/api/rooms/${roomId}/leave`, new Blob([], { type: 'application/json' }));
    }
    // Reconnect when restored from bfcache or tab becomes visible again
    async function handlePageShow(e: PageTransitionEvent) {
      if (!e.persisted) return;
      if (kickedRef.current) return; // don't rejoin after being kicked
      reconnectingFromBfcache = true;
      leaveSent = false;
      const u = userRef.current;
      if (u) {
        await joinServer(u).catch(() => {});
      }
      if (mountedRef.current) connectSSE();
      // Clear flag after a short delay to prevent visibilitychange from double-firing
      setTimeout(() => { reconnectingFromBfcache = false; }, 500);
    }
    function handleVisibilityChange() {
      if (document.visibilityState !== 'visible') return;
      if (reconnectingFromBfcache) return; // pageshow already handled it
      reconnectIfClosed();
    }
    // The browser knows it is offline before the stream notices: say so at once.
    function handleOffline() {
      if (kickedRef.current || !userRef.current) return;
      setSseStatus('reconnecting');
    }
    // Back online: a stream that lived through the gap may be dead without knowing it, so open a new one.
    function reconnectNow() {
      if (kickedRef.current || !userRef.current) return;
      sseRetryCount.current = 0;
      connectSSE();
    }
    // Back on the tab: don't wait for the backoff.
    function reconnectIfClosed() {
      if (kickedRef.current || !userRef.current) return;
      if (!eventSourceRef.current || eventSourceRef.current.readyState === EventSource.CLOSED) {
        sseRetryCount.current = 0;
        connectSSE();
      }
    }
    window.addEventListener('pagehide', handleLeave);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('online', reconnectNow);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    teardownRef.current = () => {
      window.removeEventListener('pagehide', handleLeave);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('online', reconnectNow);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  });
  // Once, on mount.
  useEffect(() => {
    if (joinStartedRef.current) return;
    joinStartedRef.current = true;
    startSession();
  }, []);

  /** The join form was sent, with a name as the server keeps it (never empty). */
  async function joinWith(name: string, avatar: string) {
    if (joining) return;
    setJoining(true); setJoinError(null);
    const u: LocalUser = { id: browserId(), name, avatar };
    saveProfile(u);
    const result = await joinServer(u).catch(() => 'offline' as const);
    setJoining(false);
    if (result === 'offline') { setJoinError(result); return; }
    if (result === 'kicked') { markKicked(); return; }
    if (result !== 'ok') { setJoinError(result); setJoinClosed(result === 'closed'); return; }
    const joined = userRef.current ?? u;
    setUser(joined);
    registerTabRef.current?.(joined.id);
    connectSSE();
  }

  /** A new name or avatar from the profile dialog. */
  async function saveProfileChange(name: string, avatar: string) {
    if (!user) return;
    const u: LocalUser = { ...user, name, avatar };
    saveProfile(u);
    setUser(u);
    userRef.current = u;
    await joinServer(u).catch(() => { /* SSE will sync */ });
    setNameClashNote(null);
  }
  /** The note about a name like someone else's was dismissed: not said again for that name. */
  function dismissNameClash() {
    clashDismissedRef.current = nameClashNote;
    setNameClashNote(null);
  }

  function flashActionError(message: string, ms = 3000) {
    setActionError(message);
    // A newer message gets its full time (the older one's timer would cut it short).
    if (actionErrorTimerRef.current) clearTimeout(actionErrorTimerRef.current);
    actionErrorTimerRef.current = setTimeout(() => setActionError(null), ms);
  }
  /** Why the server refused, by its code; null for the codes that give no reason (`rejected`, or one we don't know). */
  function refusalText(code: unknown): string | null {
    switch (code) {
      case 'host_only': return t.refusedHostOnly;
      case 'item_gone': return t.refusedItemGone;
      case 'round_changed': return t.refusedRoundChanged;
      case 'spectator': return t.refusedSpectator;
      case 'anonymous_locked': return t.refusedAnonymousLocked;
      case 'server_error': case 'busy': return t.refusedServerError;
      case 'invalid': return t.refusedInvalid;
      case 'too_large': return t.refusedTooLarge;
      case 'rate_limited': return t.actionRateLimited;
      default: return null;
    }
  }
  /** A refusal with a reason is said; a bare one stays quiet (mostly a race the next snapshot settles: a double click, two people at once). */
  function reportRefusal(_status: number, code: unknown) {
    const text = refusalText(code);
    if (text) flashActionError(text, 4000);
  }
  /** Something typed was refused: say so, with the reason when there is one, never drop it silently. */
  function notSaved(_status: number, code: unknown) {
    flashActionError(refusalText(code) ?? t.actionNotSaved, 4000);
  }
  /**
   * For actions where losing a race is no news (two clicks on New Round, or
   * someone else got there first): the room on screen already shows it.
   */
  function quietIfStale(status: number, code: unknown) {
    if (code !== 'round_changed' && code !== 'item_gone') reportRefusal(status, code);
  }

  /**
   * Fire an action. If the server says we're no longer a participant (a
   * server restart, a long absence, an expired cookie) join again and retry
   * once; any other refusal is final: `onRefused` hears about it, or else
   * its reason is said (reportRefusal). A refusal that means our view was
   * behind (`item_gone`, `round_changed`) needs no fetch: the stream
   * brings the room as it is.
   */
  async function roomAction(path: string, body: Record<string, unknown>, attempt = 0, method: 'POST' | 'PATCH' | 'DELETE' = 'POST', onOk?: (data: Record<string, unknown>) => void, onRefused?: (status: number, code: unknown) => void): Promise<boolean> {
    if (!user || kickedRef.current) return false;
    const res = await callRoomApi(roomId, path, body, method);
    if (res === 'network') {
      // Network error — retry up to 2 times with backoff
      if (attempt < 2) {
        await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
        return roomAction(path, body, attempt + 1, method, onOk, onRefused);
      }
      flashActionError(t.actionNetworkErr);
      return false;
    }
    const { data } = res;
    if (res.ok) {
      // Apply the authoritative room the action returns, so our own change
      // shows immediately without waiting for the SSE echo (avoids stale UI).
      if (data && data.id && data.participants) applyRoom(data as unknown as Room);
      if (data) onOk?.(data);
      return true;
    }
    // A crash answers without a code.
    const code = data?.code ?? (res.status >= 500 ? 'server_error' : undefined);
    if (code === 'kicked') { markKicked(); return false; }
    if (code === 'room_not_found') { setRoomGone(true); return false; }
    if (code === 'not_participant' && attempt === 0) {
      const result = await joinServer(userRef.current ?? user).catch(() => 'error' as const);
      if (result === 'ok') {
        // The stream was refused while we weren't a participant; reopen it.
        if (eventSourceRef.current?.readyState !== EventSource.OPEN) connectSSE();
        return roomAction(path, body, 1, method, onOk, onRefused);
      }
      if (result === 'kicked') { markKicked(); return false; }
      // Re-join itself failed — surface to user
      flashActionError(t.actionRejoinFailed, 4000);
      return false;
    }
    if (res.status === 429) flashActionError(t.actionRateLimited);
    else (onRefused ?? reportRefusal)(res.status, code);
    return false;
  }

  // Keep room token cookie alive while user is in the room (sliding expiration)
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      fetch(`/api/rooms/${roomId}/refresh`, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: '{}',
      }).catch(() => {});
    }, 30 * 60 * 1000); // 30 minutes
    return () => clearInterval(interval);
  }, [user, roomId]);

  return {
    room, user, roomGone, kicked, bootstrapped,
    joining, joinError, joinClosed, joinDefaults, joinWith,
    sseStatus, clockOffset, chatMessages, unreadChat, setUnreadChat,
    countdown, setCountdown, shake, nudgeToast, deckToast, tabNudged, setTabNudged,
    nameClashNote, dismissNameClash, saveProfileChange,
    actionError, flashActionError, reportRefusal, notSaved, quietIfStale, roomAction,
  };
}
