import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import { DECK_CARDS } from '@/lib/deck';
import { MAX_NAME, MAX_PARTICIPANTS, MAX_QUEUE, MAX_ROOM_NAME, MAX_STORY } from '@/lib/limits';
import { ROOM_NAME_FALLBACK, cleanRestoredRoom, type Room } from '@/lib/store';

const NOW = 1_800_000_000_000;
const HOST = '11111111-1111-4111-8111-111111111111';
const GUEST = '22222222-2222-4222-8222-222222222222';

/** A room as the server stores it. */
function stored(changes: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'ABCD2345',
    name: 'Sprint 42',
    creatorId: HOST,
    deckType: 'scrum',
    customCards: null,
    maxParticipants: 50,
    participants: {
      [HOST]: { id: HOST, name: 'Host', avatar: '🦊', spectator: false, away: false },
      [GUEST]: { id: GUEST, name: 'Guest', avatar: '', spectator: false, away: true },
    },
    currentItem: 'Checkout',
    votes: { [HOST]: '5', [GUEST]: '8' },
    revealed: false,
    locked: false,
    createdAt: NOW - 60_000,
    history: [{ item: 'Login', votes: { [HOST]: { name: 'Host', card: '3' } }, deckType: 'scrum', ts: NOW - 30_000, final: '3' }],
    queue: ['Search', 'Refunds'],
    timerStartedAt: NOW - 5_000,
    timerAccumMs: 1_000,
    timerLimitMs: 120_000,
    banned: [],
    settings: { autoReveal: true, anonymous: false, hostRuns: false, closed: false, reactions: true, issueUrl: 'https://example.com/browse/{key}', cardBack: 'navy' },
    itemSince: NOW - 45_000,
    kept: true,
    owners: [HOST],
    version: 17,
    ...changes,
  };
}

/** The cleaned room; fails the test when the copy was dropped. */
function clean(changes: Record<string, unknown> = {}): Room {
  const room = cleanRestoredRoom(stored(changes));
  assert.notEqual(room, null);
  return room!;
}

beforeEach(() => {
  mock.timers.enable({ apis: ['Date'], now: NOW });
});
afterEach(() => {
  mock.timers.reset();
});

describe('cleanRestoredRoom', () => {
  test('a sound copy comes back as it was stored', () => {
    assert.deepEqual(clean(), stored());
  });

  test('a copy without a valid room code is dropped whole', () => {
    for (const id of [undefined, null, 5, '', 'abcd2345', 'ABCD234', 'ABCD23456', 'ABCD-345', '__proto__', ['ABCD2345']]) {
      assert.equal(cleanRestoredRoom(stored({ id })), null, String(id));
    }
    for (const raw of [null, undefined, 'room', 5, [], [stored()]]) assert.equal(cleanRestoredRoom(raw), null);
  });

  test('fields nobody could have sent are left behind', () => {
    const room = clean({ isAdmin: true, __proto__: { polluted: true }, html: '<script>' }) as Room & Record<string, unknown>;
    assert.equal('isAdmin' in room, false);
    assert.equal('html' in room, false);
    assert.equal(room.polluted, undefined);
    assert.deepEqual(Object.keys(room).sort(), Object.keys(stored()).sort());
  });

  test('text passes the rules for fresh input', () => {
    const room = clean({
      name: `  Sprint\u202E ${'x'.repeat(100)}`,
      currentItem: `Check\u200Bout\n${'y'.repeat(300)}`,
      queue: [' Search ', '', 5, '\u200B', 'z'.repeat(300), null],
    });
    assert.equal(room.name.startsWith('Sprint x'), true);
    assert.equal(Array.from(room.name).length, MAX_ROOM_NAME);
    assert.equal(room.currentItem.startsWith('Checkout y'), true);
    assert.equal(Array.from(room.currentItem).length, MAX_STORY);
    assert.deepEqual(room.queue, ['Search', 'z'.repeat(MAX_STORY)]);
  });

  test('a name with nothing left gets the fallback; a current story with nothing left is none', () => {
    assert.equal(clean({ name: '\u200B' }).name, ROOM_NAME_FALLBACK);
    assert.equal(clean({ name: 42 }).name, ROOM_NAME_FALLBACK);
    assert.equal(clean({ currentItem: { text: 'x' } }).currentItem, '');
  });

  test('the queue holds no more than a queue may', () => {
    assert.equal(clean({ queue: Array.from({ length: 500 }, (_, i) => `Story ${i}`) }).queue.length, MAX_QUEUE);
    assert.deepEqual(clean({ queue: 'Search' }).queue, []);
  });

  test('an unknown deck becomes Scrum; a custom deck needs two cards left after cleaning', () => {
    assert.equal(clean({ deckType: 'tarot', votes: {} }).deckType, 'scrum');
    const custom = clean({ deckType: 'custom', customCards: [' S ', 'S', 'M', '✓', 7, 'LONGER'], votes: { [HOST]: 'M', [GUEST]: 'XL' } });
    assert.equal(custom.deckType, 'custom');
    assert.deepEqual(custom.customCards, ['S', 'M', 'LONG']);
    assert.deepEqual(custom.votes, { [HOST]: 'M' });
    for (const customCards of [['S'], ['S', 'S'], [], null, 'S,M', undefined]) {
      const fixed = clean({ deckType: 'custom', customCards });
      assert.equal(fixed.deckType, 'scrum', JSON.stringify(customCards));
      assert.equal(fixed.customCards, null);
    }
    // Custom cards on a deck that isn't custom are not kept.
    assert.equal(clean({ deckType: 'fibonacci', customCards: ['A', 'B'] }).customCards, null);
  });

  test('people need a real id and a name; the rest are dropped and their page joins again', () => {
    const room = clean({
      participants: {
        [HOST]: { name: ` Ho\u200Bst ${'x'.repeat(40)}`, avatar: '<img>', spectator: 'yes', away: 1 },
        [GUEST]: { name: '\u200B' },
        'not-an-id': { name: 'Mallory' },
        constructor: { name: 'Proto' },
        '33333333-3333-4333-8333-333333333333': 'Trudy',
        '44444444-4444-4444-8444-444444444444': { name: 'Dana', avatar: '🐼', spectator: true, away: true },
      },
    });
    assert.deepEqual(Object.keys(room.participants), [HOST, '44444444-4444-4444-8444-444444444444']);
    const host = room.participants[HOST];
    assert.equal(host.id, HOST);
    assert.equal(Array.from(host.name).length, MAX_NAME);
    assert.equal(host.name.startsWith('Host x'), true);
    assert.equal(host.avatar, '');
    assert.equal(host.spectator, false);
    assert.equal(host.away, false);
    assert.deepEqual(room.participants['44444444-4444-4444-8444-444444444444'], {
      id: '44444444-4444-4444-8444-444444444444', name: 'Dana', avatar: '🐼', spectator: true, away: true,
    });
  });

  test('no more people than the room takes, and that between 2 and the most a room may', () => {
    const participants = Object.fromEntries(Array.from({ length: 80 }, () => [randomUUID(), { name: 'Someone' }]));
    assert.equal(Object.keys(clean({ participants, maxParticipants: 9_999 }).participants).length, MAX_PARTICIPANTS);
    assert.equal(Object.keys(clean({ participants, maxParticipants: 3 }).participants).length, 3);
    assert.equal(clean({ maxParticipants: 0 }).maxParticipants, 2);
    for (const maxParticipants of ['50', 12.5, NaN, null, undefined]) {
      assert.equal(clean({ maxParticipants }).maxParticipants, MAX_PARTICIPANTS, String(maxParticipants));
    }
  });

  test('someone on the ban list is not in the room', () => {
    const room = clean({ banned: [GUEST, 'junk', GUEST, 7] });
    assert.deepEqual(room.banned, [GUEST]);
    assert.deepEqual(Object.keys(room.participants), [HOST]);
    assert.deepEqual(room.votes, { [HOST]: '5' });
  });

  test('the host is someone in the room: a voter before a spectator', () => {
    const gone = '99999999-9999-4999-8999-999999999999';
    assert.equal(clean({ creatorId: gone }).creatorId, HOST);
    assert.equal(clean({ creatorId: 'junk' }).creatorId, HOST);
    const participants = { [HOST]: { name: 'Host', spectator: true }, [GUEST]: { name: 'Guest' } };
    assert.equal(clean({ creatorId: gone, participants }).creatorId, GUEST);
    assert.equal(clean({ creatorId: gone, participants: { [HOST]: { name: 'Host', spectator: true } } }).creatorId, HOST);
  });

  test('an empty room keeps its host id for when they come back, or has none', () => {
    assert.equal(clean({ participants: {}, votes: {} }).creatorId, HOST);
    assert.equal(clean({ participants: {}, votes: {}, creatorId: '' }).creatorId, '');
    assert.equal(clean({ participants: 'nobody', votes: {}, creatorId: 5 }).creatorId, '');
  });

  test('a vote is a card of the deck by someone in the room', () => {
    const room = clean({ votes: { [HOST]: '5', [GUEST]: '6', 'not-an-id': '5', constructor: '5', '99999999-9999-4999-8999-999999999999': '5' } });
    assert.deepEqual(room.votes, { [HOST]: '5' });
    assert.deepEqual(clean({ votes: { [HOST]: 5, [GUEST]: ['8'] } }).votes, {});
    assert.deepEqual(clean({ votes: [['x', '5']] }).votes, {});
    assert.equal(DECK_CARDS.scrum.includes('6'), false);
  });

  test('after an anonymous reveal, the cards of people who left stay on the table', () => {
    const GONE = '99999999-9999-4999-8999-999999999999';
    const votes = { [HOST]: '5', [GONE]: '8', 'not-an-id': '5' };
    const anonymous = { ...(stored().settings as object), anonymous: true };
    assert.deepEqual(clean({ votes, revealed: true, settings: anonymous }).votes, { [HOST]: '5', [GONE]: '8' });
    // Not before the reveal, and not where names are shown.
    assert.deepEqual(clean({ votes, settings: anonymous }).votes, { [HOST]: '5' });
    assert.deepEqual(clean({ votes, revealed: true }).votes, { [HOST]: '5' });
  });

  test('flags are booleans or their default; revealed and locked only when stored as true', () => {
    const room = clean({
      revealed: 'true', locked: 1,
      settings: { autoReveal: 'yes', anonymous: 1, hostRuns: null, closed: {}, reactions: 0, issueUrl: 'javascript:alert(1)//{key}', extra: true },
    });
    assert.equal(room.revealed, false);
    assert.equal(room.locked, false);
    assert.deepEqual(room.settings, { autoReveal: false, anonymous: false, hostRuns: false, closed: false, reactions: true, issueUrl: '', cardBack: 'classic' });
    assert.deepEqual(clean({ settings: null }).settings, { autoReveal: false, anonymous: false, hostRuns: false, closed: false, reactions: true, issueUrl: '', cardBack: 'classic' });
    assert.equal(clean({ settings: { reactions: false } }).settings.reactions, false);
  });

  test('times are finite numbers from 0, never in the future; a countdown is one of the offered lengths', () => {
    const bad = clean({ createdAt: 'yesterday', timerStartedAt: -5, timerAccumMs: Infinity, timerLimitMs: 61_000 });
    assert.equal(bad.createdAt, NOW);
    assert.equal(bad.timerStartedAt, null);
    assert.equal(bad.timerAccumMs, 0);
    assert.equal(bad.timerLimitMs, null);
    const ahead = clean({ createdAt: NOW + 10_000, timerStartedAt: NOW + 10_000 });
    assert.equal(ahead.createdAt, NOW);
    assert.equal(ahead.timerStartedAt, NOW);
    assert.equal(clean({ timerStartedAt: 0 }).timerStartedAt, null);
    assert.equal(clean({ timerStartedAt: NaN }).timerStartedAt, null);
    assert.equal(clean({ timerLimitMs: '120000' }).timerLimitMs, null);
  });

  test('history: rounds with cleaned text, votes by id or placeholder, a deck that exists', () => {
    const room = clean({
      history: [
        'junk',
        { item: ` Log\u200Bin ${'x'.repeat(300)}`, deckType: 'tarot', ts: -1, final: ' 13 ', votes: {
          [HOST]: { name: ` Ho\u200Bst `, card: ' 5 ' },
          v1: { name: '', card: '8' },
          v100: { name: '', card: '8' },
          mallory: { name: 'M', card: '8' },
          [GUEST]: { name: 'Guest', card: '' },
          '33333333-3333-4333-8333-333333333333': 'x',
        } },
        { votes: null },
      ],
    });
    assert.equal(room.history.length, 2);
    const [first, second] = room.history;
    assert.equal(Array.from(first.item).length, MAX_STORY);
    assert.equal(first.item.startsWith('Login x'), true);
    assert.equal(first.deckType, 'scrum');
    assert.equal(first.ts, 0);
    assert.equal(first.final, '13');
    assert.deepEqual(first.votes, { [HOST]: { name: 'Host', card: '5' }, v1: { name: '', card: '8' } });
    assert.deepEqual(second, { item: '', votes: {}, deckType: 'scrum', ts: 0 });
    assert.deepEqual(clean({ history: { 0: {} } }).history, []);
  });

  test('history: the last 50 rounds, and fewer when they are large', () => {
    const round = (i: number) => ({ item: `Story ${i}`, votes: {}, deckType: 'scrum', ts: i });
    const many = clean({ history: Array.from({ length: 80 }, (_, i) => round(i)) });
    assert.equal(many.history.length, 50);
    assert.equal(many.history[0].item, 'Story 30');

    const votes = Object.fromEntries(Array.from({ length: 50 }, () => [randomUUID(), { name: 'x'.repeat(MAX_NAME), card: '13' }]));
    const large = clean({ history: Array.from({ length: 50 }, (_, i) => ({ ...round(i), votes })) });
    assert.ok(JSON.stringify(large.history).length <= 48_000);
    assert.ok(large.history.length < 50);
    assert.equal(large.history.at(-1)?.item, 'Story 49');
  });

  test('owners and the ban list are ids, without repeats, the last of them', () => {
    const ids = Array.from({ length: 30 }, () => randomUUID());
    const room = clean({ owners: [...ids, ids[29], 'junk', null] });
    assert.deepEqual(room.owners, ids.slice(-20));
    assert.deepEqual(clean({ owners: 'me' }).owners, []);
    const banned = Array.from({ length: 250 }, () => randomUUID());
    assert.deepEqual(clean({ banned }).banned, banned.slice(-200));
  });

  test('kept only when stored as true: a room once kept by an account is not', () => {
    assert.equal(clean({ kept: undefined, savedBy: 'user-1' }).kept, false);
    assert.equal(clean({ kept: 'true' }).kept, false);
  });

  test('the version is a whole number from 1', () => {
    for (const version of [0, -3, 1.5, '17', null, NaN, 2 ** 60]) assert.equal(clean({ version }).version, 1, String(version));
    assert.equal(clean({ version: 400 }).version, 400);
  });
});
