/**
 * Telling people in a room apart: the initial shown without an avatar, and the
 * tag beside a name that reads like someone else's. No server imports.
 */

import { nameSkeleton } from '@/lib/confusables';

/** First letter, upper-cased the way the language does it (Turkish i → İ); never half an emoji. */
export function initialOf(name: string, locale: string): string {
  return Array.from(name.trim())[0]?.toLocaleUpperCase(locale) ?? '';
}

// A name tag's characters: none that pass for another (0/O, 1/I/l, 2/Z, 5/S, 6/G, 8/B).
const TAG_CHARS = 'ACDEFHJKMNPRTUVWXY3479';

/** Three characters from someone's id (FNV-1a): the same on every screen, for as long as they're in the room. */
export function nameTagOf(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  h >>>= 0;
  let tag = '';
  for (let i = 0; i < 3; i++) {
    tag += TAG_CHARS[h % TAG_CHARS.length];
    h = Math.floor(h / TAG_CHARS.length);
  }
  return tag;
}

/** Of these people (id, name as shown), the ones whose name reads like someone else's. */
export function lookalikeIds(people: Iterable<readonly [string, string]>): Set<string> {
  const bySkeleton = new Map<string, Set<string>>();
  for (const [id, name] of people) {
    const key = nameSkeleton(name);
    if (!key) continue;
    const ids = bySkeleton.get(key) ?? new Set<string>();
    ids.add(id);
    bySkeleton.set(key, ids);
  }
  const out = new Set<string>();
  for (const ids of bySkeleton.values()) if (ids.size > 1) ids.forEach(id => out.add(id));
  return out;
}

/** A name with its tag, for labels ("Remove: Aleyna (K3F)"), when the name alone could be two people. */
export function taggedName(name: string, id: string, lookalikes: Set<string>): string {
  return lookalikes.has(id) ? `${name} (${nameTagOf(id)})` : name;
}
