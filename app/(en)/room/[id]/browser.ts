/**
 * What the room page asks of the browser: local storage, the clipboard, saving a file, and the room
 * API calls. Kept outside the components: the React Compiler can't optimize a component whose body
 * has these try/catch shapes.
 */

import type { Room } from '@/lib/store';
import { ownerKeyFor, ownerLink } from '@/lib/ownedRooms';

/** Hand the browser a file to save. */
export function saveFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Today in the device's time zone, as YYYY-MM-DD. */
export function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Keys belong to whatever has focus when it takes text (a field, an editable area). */
export function isTextTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}

/**
 * A paste into a one-line field: its line breaks become `joiner` (the browser
 * would drop them and glue the lines together). Inserted as typing, so undo
 * and maxLength still apply.
 */
export function pasteOneLine(e: React.ClipboardEvent<HTMLInputElement>, joiner = ' ') {
  const text = e.clipboardData.getData('text/plain');
  if (!/[\r\n]/.test(text)) return;
  e.preventDefault();
  document.execCommand('insertText', false, text.trim().split(/\s*[\r\n]+\s*/).join(joiner));
}

/** A menu, popover or dialog is open: Escape and letters are its own. */
export function overlayOpen(): boolean {
  return document.querySelector('[role="menu"], [role="dialog"], [aria-modal="true"]') !== null;
}

// Parsing and storage helpers live outside the component: the React Compiler
// can't optimize a component whose body has these try/catch shapes.

/** An event payload, or null if it isn't valid JSON. */
export function parseJson<T>(data: string): T | null {
  try { return JSON.parse(data) as T; } catch { return null; }
}

/** Put this room first in the device's recent rooms (shown on the home page). */
export function rememberRecentRoom(room: Room) {
  try {
    const key = 'scrumPoker_recentRooms';
    const existing: { id: string; name: string; ts: number }[] = JSON.parse(localStorage.getItem(key) ?? '[]');
    const filtered = existing.filter(r => r.id !== room.id);
    filtered.unshift({ id: room.id, name: room.name, ts: Date.now() });
    localStorage.setItem(key, JSON.stringify(filtered.slice(0, 5)));
  } catch { /* storage unavailable */ }
}

/** Copy the owner link of a room this browser keeps; false if it can't. */
export async function copyOwnerLink(roomId: string): Promise<boolean> {
  const key = ownerKeyFor(roomId);
  if (!key) return false;
  try {
    await navigator.clipboard.writeText(ownerLink(roomId, key));
    return true;
  } catch {
    return false;
  }
}

export function saveProfile(u: { name: string; avatar: string }) {
  storeSetting('scrumPoker_user', JSON.stringify({ name: u.name, avatar: u.avatar }));
}

/** The nickname and avatar chosen last on this device, if any. */
export function loadProfile(): { name?: string; avatar?: string } | null {
  return parseJson<{ name?: string; avatar?: string }>(readSetting('scrumPoker_user') ?? 'null');
}

export function readSetting(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function storeSetting(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
  } catch { /* storage unavailable */ }
}

/* Several tabs of one person share a seat: leave only when the last closes. */
export function tabsKey(roomId: string, uid: string) {
  return `scrumPoker_tabs_${roomId}_${uid}`;
}

export function registerTab(roomId: string, uid: string, tabId: string) {
  const tabs = new Set(parseJson<string[]>(readSetting(tabsKey(roomId, uid)) ?? '[]') ?? []);
  tabs.add(tabId);
  storeSetting(tabsKey(roomId, uid), JSON.stringify([...tabs]));
}

/** Returns true if this was the last tab. */
export function deregisterTab(roomId: string, uid: string, tabId: string): boolean {
  const tabs = new Set(parseJson<string[]>(readSetting(tabsKey(roomId, uid)) ?? '[]') ?? []);
  tabs.delete(tabId);
  storeSetting(tabsKey(roomId, uid), tabs.size === 0 ? null : JSON.stringify([...tabs]));
  return tabs.size === 0;
}

/** Why the stream closed: the room is gone, we're no longer in it, or neither (or unknown). */
export async function roomCheck(roomId: string): Promise<'gone' | 'outsider' | 'member' | 'unknown'> {
  try {
    // The summary only: the whole room (history and all) would be thrown away.
    const res = await fetch(`/api/rooms/${roomId}?summary=1`);
    if (res.status === 404) return 'gone';
    if (!res.ok) return 'unknown';
    const data = await res.json();
    return data.member ? 'member' : 'outsider';
  } catch {
    return 'unknown'; // offline
  }
}

/** One room API call; 'network' when it never got an answer. */
export async function callRoomApi(roomId: string, path: string, body: Record<string, unknown>, method: 'POST' | 'PATCH' | 'DELETE'): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null } | 'network'> {
  try {
    const res = await fetch(`/api/rooms/${roomId}/${path}`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch {
    return 'network';
  }
}

/** The invite QR as a data URL; the library loads only when someone shares. */
export async function inviteQr(url: string): Promise<string> {
  const m = await import('qrcode');
  // The app's ink (slate-900) on white.
  return (m.toDataURL ?? m.default.toDataURL)(url, { width: 320, margin: 1, color: { dark: '#23262D', light: '#FFFFFF' } });
}

/** One join request; the owner key only when there is one to show. */
export function sendJoin(roomId: string, u: { id: string; name: string; avatar: string }, ownerKey: string | null): Promise<Response> {
  return fetch(`/api/rooms/${roomId}/join`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: u.id, name: u.name, avatar: u.avatar, ...(ownerKey ? { ownerKey } : {}) }),
  });
}

// The story parser is needed only to add stories: it loads when the queue opens.
let storyImport: typeof import('@/lib/storyImport') | null = null;

export function loadStoryImport(): Promise<typeof import('@/lib/storyImport')> {
  return import('@/lib/storyImport').then(m => (storyImport = m));
}

/** The story parser, once it has loaded (a paste can't wait for it). */
export function loadedStoryImport(): typeof import('@/lib/storyImport') | null {
  return storyImport;
}

/** Copy to the clipboard; the clipboard API is missing outside secure contexts. */
export function copyText(text: string, onCopied: () => void) {
  navigator.clipboard?.writeText(text).then(onCopied).catch(() => { /* copy failed – nothing to show */ });
}

/**
 * Hand text or a link to the device's share sheet, on devices that are used by touch
 * (on a desktop the clipboard is what people want). False when there is no sheet or it
 * failed: copy instead. Closing the sheet without sharing counts as done.
 */
export async function shareText(data: { title?: string; text?: string; url?: string }): Promise<boolean> {
  if (typeof navigator.share !== 'function' || !window.matchMedia('(pointer: coarse)').matches) return false;
  try {
    await navigator.share(data);
    return true;
  } catch (err) {
    return err instanceof DOMException && err.name === 'AbortError';
  }
}

/** Fill the screen with the page (the presentation view), where the browser allows it. */
export function enterFullscreen(): void {
  try {
    void document.documentElement.requestFullscreen?.().catch(() => { /* not allowed here: the view works without it */ });
  } catch { /* an old browser: the view works without it */ }
}

/** Leave full screen, if the page is in it. */
export function leaveFullscreen(): void {
  if (!document.fullscreenElement) return;
  try {
    void document.exitFullscreen?.().catch(() => { /* already left */ });
  } catch { /* already left */ }
}

/** The picture drawer (shareImage.ts), fetched the first time someone shares one. */
export function loadShareImage(): Promise<typeof import('./shareImage')> {
  return import('./shareImage');
}
