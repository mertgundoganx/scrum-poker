/**
 * Types and constants the room's parts share.
 */

import type { MenuSettings } from './RoomMoreMenu';

/** Settings of a room from before a setting existed. */
export const DEFAULT_SETTINGS: MenuSettings = { autoReveal: false, anonymous: false, hostRuns: false, closed: false, reactions: true, issueUrl: '', cardBack: 'classic' };

// Typed card values wait this long for another key ("1" then "3" is 13).
export const KEY_BUFFER_MS = 600;

/** A question as the language writes it ("Host?", "Hôte ?", "主持人？"). */
export function asQuestion(text: string, locale: string): string {
  if (locale === 'zh') return `${text}？`;
  if (locale === 'ar') return `${text}؟`;
  if (locale === 'fr') return `${text} ?`;
  return `${text}?`;
}

export interface LocalUser { id: string; name: string; avatar: string; }

// A queued story's buttons (from sm) and its menu button (on phones), as data-queue-control names them.
export type QueueControl = 'up' | 'down' | 'edit' | 'remove' | 'menu';

export type JoinResult = 'ok' | 'full' | 'closed' | 'not_found' | 'kicked' | 'rate_limited' | 'error';
