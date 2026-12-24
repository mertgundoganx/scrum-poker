import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import { MAX_PARTICIPANTS } from '@/lib/limits';
import {
  cleanRestoredRoom, connect, createRoom, disconnect, editInQueue, encodeRoomForViewer, joinRoom, kickUser, liveRoom, removeFromQueue,
  resetRound, revealVotes, reviveRoom, revoteRound, sanitizeRoomForViewer, setDeckType, setKept, setQueue, setSettings,
  setSpectator, settleEarly, skipStory, submitVote, voteEarly,
  type Room,
} from '@/lib/store';

const ADDRESS = '198.51.100.7';

function ok(result: Room | string | null): Room {
  assert.equal(typeof result, 'object', `refused: ${String(result)}`);
  assert.notEqual(result, null);
  return result as Room;
}

/** A room with a connected host and guests, and three stories: one on the table, two queued. */
function roomWith(guests = 2) {
  const host = randomUUID();
  const room = createRoom('Sprint 42', host, 'Host', '', 'scrum', null, MAX_PARTICIPANTS, undefined, ADDRESS);
  connect(room.id, host, ADDRESS);
  const people = [host];
  for (let i = 0; i < guests; i++) {
    const id = randomUUID();
    ok(joinRoom(room.id, { id, name: `Guest ${i + 1}`, avatar: '' }));
    connect(room.id, id, ADDRESS);
    people.push(id);
  }
  ok(setQueue(room.id, host, ['Login', 'Search', 'Refunds'], 'append'));
  return { id: room.id, room, host, people };
}

/** Their last stream closes and the grace period passes: they are out of the room. */
function leave(id: string, userId: string): void {
  disconnect(id, userId, ADDRESS);
  mock.timers.tick(120_000);
}

beforeEach(() => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 });
});
afterEach(() => {
  mock.timers.reset();
});

describe('voting ahead on a queued story', () => {
  test('only the voter sees the card; everyone sees how many voted', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    assert.equal(room.currentItem, 'Login');
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, b, 'Search', '8'));
    assert.deepEqual(sanitizeRoomForViewer(room, a).early, { items: [{ item: 'Search', count: 2, mine: '5' }], agreed: 0 });
    assert.deepEqual(sanitizeRoomForViewer(room, host).early, { items: [{ item: 'Search', count: 2 }], agreed: 0 });
    // Nothing of the server's own record goes out, in an answer or on the stream.
    const sent = JSON.stringify(sanitizeRoomForViewer(room, host));
    assert.equal(sent.includes('earlyVotes'), false);
    assert.equal(sent.includes('"8"'), false);
    const stream = encodeRoomForViewer(room, host, { historyKey: null, queue: null }).json;
    assert.equal(stream.includes('earlyVotes'), false);
    assert.equal(stream.includes('"mine"'), false);
    assert.deepEqual(JSON.parse(stream).early, { items: [{ item: 'Search', count: 2 }], agreed: 0 });
  });

  test('a stream gets them again only when they changed', () => {
    const { id, room, host, people: [, a] } = roomWith();
    const first = encodeRoomForViewer(room, host, { historyKey: null, queue: null });
    assert.equal('early' in JSON.parse(first.json), true);
    assert.equal('early' in JSON.parse(encodeRoomForViewer(room, host, first.sent).json), false);
    ok(voteEarly(id, a, 'Search', '3'));
    assert.equal(JSON.parse(encodeRoomForViewer(room, host, first.sent).json).early.items[0].count, 1);
  });

  test('refused for a story that is not queued, a card not in the deck, and a spectator', () => {
    const { id, people: [, a] } = roomWith();
    assert.equal(voteEarly(id, a, 'Login', '5'), 'item_gone');
    assert.equal(voteEarly(id, a, 'Nowhere', '5'), 'item_gone');
    assert.equal(voteEarly(id, a, 'Search', '4'), 'rejected');
    assert.equal(voteEarly(id, randomUUID(), 'Search', '5'), 'rejected');
    ok(setSpectator(id, a, true));
    assert.equal(voteEarly(id, a, 'Search', '5'), 'spectator');
  });

  test('a vote can be changed and taken back', () => {
    const { id, room, people: [, a] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, a, 'Search', '13'));
    assert.deepEqual(sanitizeRoomForViewer(room, a).early?.items, [{ item: 'Search', count: 1, mine: '13' }]);
    ok(voteEarly(id, a, 'Search', null));
    assert.deepEqual(sanitizeRoomForViewer(room, a).early?.items, []);
    assert.deepEqual(room.earlyVotes, []);
  });

  test('the votes follow a story that is edited, and go with one that is removed', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, a, 'Refunds', '8'));
    ok(editInQueue(id, host, 0, 'Search v2', 'Search'));
    assert.deepEqual(room.earlyVotes?.map(e => e.item), ['Search v2', 'Refunds']);
    ok(removeFromQueue(id, host, 1, 'Refunds'));
    assert.deepEqual(room.earlyVotes?.map(e => e.item), ['Search v2']);
    ok(setQueue(id, host, [], 'replace'));
    assert.deepEqual(room.earlyVotes, []);
  });

  test('a new deck drops them, and someone removed takes theirs along', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, b, 'Search', '5'));
    ok(kickUser(id, host, a));
    assert.deepEqual(room.earlyVotes, [{ item: 'Search', votes: { [b]: '5' } }]);
    ok(setDeckType(id, host, 'tshirt'));
    assert.deepEqual(room.earlyVotes, []);
  });
});

describe('the round of a story that was voted on ahead', () => {
  test('starts with those cards: on the seats of the people here, beside the table for the others', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, b, 'Search', '8'));
    // b leaves for good before the story's round.
    leave(id, b);
    assert.equal(b in room.participants, false);
    ok(resetRound(id, host, 'Login'));
    assert.equal(room.currentItem, 'Search');
    assert.deepEqual(room.votes, { [a]: '5' });
    assert.deepEqual(room.aheadVotes, { [b]: '8' });
    assert.deepEqual(room.earlyVotes, []);
    // Face down: a count and nothing else.
    const hidden = sanitizeRoomForViewer(room, host);
    assert.deepEqual(hidden.ahead, { count: 1 });
    assert.equal(JSON.stringify(hidden).includes('aheadVotes'), false);
    assert.equal(JSON.parse(encodeRoomForViewer(room, host, { historyKey: null, queue: null }).json).ahead.count, 1);
    // Revealed: the card, without who.
    ok(submitVote(id, host, '5'));
    ok(revealVotes(id, host));
    assert.deepEqual(sanitizeRoomForViewer(room, host).ahead, { count: 1, cards: ['8'] });
    assert.deepEqual(JSON.parse(encodeRoomForViewer(room, host, { historyKey: null, queue: null }).json).ahead, { count: 1, cards: ['8'] });
    // Recorded with the round, without a name.
    ok(resetRound(id, host, 'Search', '5'));
    const round = room.history.at(-1);
    assert.equal(round?.item, 'Search');
    assert.deepEqual(round?.votes[b], { name: '', card: '8' });
    assert.deepEqual(round?.votes[a], { name: 'Guest 1', card: '5' });
    assert.equal(room.aheadVotes, undefined);
  });

  test('someone who voted ahead and arrives before the reveal gets the card on their seat', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(voteEarly(id, b, 'Search', '8'));
    leave(id, b);
    ok(resetRound(id, host, 'Login'));
    assert.deepEqual(room.aheadVotes, { [b]: '8' });
    ok(joinRoom(id, { id: b, name: 'Guest 2', avatar: '' }));
    assert.deepEqual(room.votes, { [b]: '8' });
    assert.deepEqual(room.aheadVotes, {});
    assert.equal(sanitizeRoomForViewer(room, a).ahead, undefined);
  });

  test('in an anonymous room the cards cast ahead are among the rest, sorted', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(setSettings(id, host, { anonymous: true }));
    ok(voteEarly(id, b, 'Search', '8'));
    leave(id, b);
    ok(resetRound(id, host, 'Login'));
    ok(submitVote(id, a, '3'));
    ok(revealVotes(id, host));
    const seen = sanitizeRoomForViewer(room, a);
    assert.deepEqual(seen.anonymousVotes, ['3', '8']);
    assert.deepEqual(seen.ahead, { count: 1 });
    ok(resetRound(id, host, 'Search'));
    assert.deepEqual(room.history.at(-1)?.votes, { v1: { name: '', card: '3' }, v2: { name: '', card: '8' } });
  });

  test('a spectator\'s vote cast ahead is not dealt', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(setSpectator(id, a, true));
    ok(resetRound(id, host, 'Login'));
    assert.deepEqual(room.votes, {});
    assert.equal(room.aheadVotes, undefined);
  });

  test('a skipped story keeps the cards nobody has seen', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(submitVote(id, a, '5'));
    ok(skipStory(id, host, 'Login'));
    assert.equal(room.currentItem, 'Search');
    assert.deepEqual(room.queue, ['Refunds', 'Login']);
    assert.deepEqual(room.earlyVotes, [{ item: 'Login', votes: { [a]: '5' } }]);
  });
});

describe('recording the stories everyone agrees on', () => {
  test('two or more votes on one estimate settle a story; the rest stay queued', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, b, 'Search', '5'));
    ok(voteEarly(id, a, 'Refunds', '8'));
    ok(voteEarly(id, b, 'Refunds', '13'));
    assert.equal(sanitizeRoomForViewer(room, host).early?.agreed, 1);
    ok(settleEarly(id, host));
    assert.deepEqual(room.queue, ['Refunds']);
    assert.deepEqual(room.history.map(h => [h.item, h.final]), [['Search', '5']]);
    assert.deepEqual(room.history[0].votes[a], { name: 'Guest 1', card: '5' });
    assert.deepEqual(room.earlyVotes?.map(e => e.item), ['Refunds']);
    assert.equal(sanitizeRoomForViewer(room, host).early?.agreed, 0);
  });

  test('one vote, or agreeing on "?", settles nothing', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, a, 'Refunds', '?'));
    ok(voteEarly(id, b, 'Refunds', '?'));
    assert.equal(sanitizeRoomForViewer(room, host).early?.agreed, 0);
    ok(settleEarly(id, host));
    assert.equal(room.history.length, 0);
    assert.deepEqual(room.queue, ['Search', 'Refunds']);
  });

  test('only whoever runs the round does it', () => {
    const { id, host, people: [, a, b] } = roomWith();
    ok(setSettings(id, host, { hostRuns: true }));
    ok(voteEarly(id, a, 'Search', '5'));
    ok(voteEarly(id, b, 'Search', '5'));
    assert.equal(settleEarly(id, a), 'host_only');
  });

  test('rounds recorded in the same instant still differ by their time', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    for (const story of ['Search', 'Refunds']) {
      ok(voteEarly(id, a, story, '5'));
      ok(voteEarly(id, b, story, '5'));
    }
    ok(settleEarly(id, host));
    assert.equal(new Set(room.history.map(h => h.ts)).size, 2);
  });
});

describe('voting again on a story', () => {
  test('the cards just shown are kept for the comparison, and the count goes into the history', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(submitVote(id, a, '3'));
    ok(submitVote(id, b, '13'));
    ok(revealVotes(id, host));
    ok(revoteRound(id, host));
    assert.deepEqual(room.previous, { [a]: '3', [b]: '13' });
    assert.equal(room.revotes, 1);
    assert.deepEqual(room.votes, {});
    ok(submitVote(id, a, '5'));
    ok(submitVote(id, b, '5'));
    ok(revealVotes(id, host));
    mock.timers.tick(90_000);
    ok(resetRound(id, host, 'Login', '5'));
    const round = room.history.at(-1);
    assert.equal(round?.revotes, 1);
    assert.equal(round?.ms, 90_000);
    // The next story starts clean.
    assert.equal(room.previous, undefined);
    assert.equal(room.revotes, undefined);
  });

  test('in an anonymous room the kept cards carry no ids', () => {
    const { id, room, host, people: [, a, b] } = roomWith();
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, a, '8'));
    ok(submitVote(id, b, '3'));
    ok(revealVotes(id, host));
    ok(revoteRound(id, host));
    assert.deepEqual(room.previous, { v1: '3', v2: '8' });
  });

  test('clearing a round nobody saw keeps nothing', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(submitVote(id, a, '8'));
    ok(revoteRound(id, host));
    assert.equal(room.previous, undefined);
    assert.equal(room.revotes, undefined);
  });

  test('a round that took one vote records no count', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(submitVote(id, a, '8'));
    ok(revealVotes(id, host));
    ok(resetRound(id, host, 'Login'));
    assert.equal('revotes' in (room.history.at(-1) ?? {}), false);
  });
});

describe('a kept room and the votes that wait in it', () => {
  test('a face-down card stays when its voter leaves', () => {
    const { id, room, host, people: [, a] } = roomWith();
    ok(setKept(id, host, true));
    ok(submitVote(id, a, '5'));
    leave(id, a);
    assert.equal(a in room.participants, false);
    assert.deepEqual(room.votes, {});
    assert.deepEqual(room.aheadVotes, { [a]: '5' });
  });

  test('in a room that is not kept it goes with them, as before', () => {
    const { id, room, people: [, a] } = roomWith();
    ok(submitVote(id, a, '5'));
    leave(id, a);
    assert.deepEqual(room.votes, {});
    assert.equal(room.aheadVotes, undefined);
  });

  test('opened again: the first story is on the table with the votes cast ahead on it', () => {
    const a = randomUUID();
    const b = randomUUID();
    const id = 'KEPT2345';
    assert.equal(reviveRoom({
      id, name: 'Team', deckType: 'scrum', customCards: [], autoReveal: false, anonymous: false, hostRuns: false, reactions: true,
      issueUrl: '', cardBack: 'forest', queue: ['Login', 'Search'], finals: [],
      early: [{ item: 'Login', votes: { [a]: '5', [b]: '8' } }, { item: 'Search', votes: { [a]: '3' } }, { item: 'Gone', votes: { [a]: '3' } }],
    }), true);
    const room = liveRoom(id);
    assert.ok(room);
    assert.equal(room.currentItem, 'Login');
    assert.deepEqual(room.queue, ['Search']);
    assert.deepEqual(room.aheadVotes, { [a]: '5', [b]: '8' });
    assert.deepEqual(room.earlyVotes, [{ item: 'Search', votes: { [a]: '3' } }]);
    assert.equal(room.settings.cardBack, 'forest');
    ok(joinRoom(id, { id: a, name: 'Ayla', avatar: '' }));
    assert.deepEqual(room.votes, { [a]: '5' });
    assert.deepEqual(room.aheadVotes, { [b]: '8' });
  });
});

describe('what is read back from storage', () => {
  const A = '11111111-1111-4111-8111-111111111111';
  const B = '22222222-2222-4222-8222-222222222222';
  const base = {
    id: 'ABCD2345', name: 'Sprint', creatorId: A, deckType: 'scrum', participants: { [A]: { id: A, name: 'Host', avatar: '' } },
    currentItem: 'Login', votes: {}, queue: ['Search'], history: [], banned: [],
  };

  test('votes cast ahead: queued stories, real ids, cards of the deck', () => {
    const room = cleanRestoredRoom({
      ...base,
      earlyVotes: [
        { item: 'Search', votes: { [A]: '5', [B]: '4', 'not-an-id': '5', __proto__: '5' } },
        { item: 'Search', votes: { [B]: '8' } },
        { item: 'Gone', votes: { [A]: '5' } },
        'junk',
      ],
      aheadVotes: { [A]: '5', [B]: '8', nobody: '3' },
      previous: { [A]: '5', v1: '8', v100: '8', [B]: 'XL' },
      revotes: 3,
      settings: { cardBack: 'navy' },
    });
    assert.deepEqual(room?.earlyVotes, [{ item: 'Search', votes: { [A]: '5' } }]);
    // Someone in the room has their card on their seat, not beside the table.
    assert.deepEqual(room?.aheadVotes, { [B]: '8' });
    assert.deepEqual(room?.previous, { [A]: '5', v1: '8' });
    assert.equal(room?.revotes, 3);
    assert.equal(room?.settings.cardBack, 'navy');
  });

  test('anything else is left behind', () => {
    const room = cleanRestoredRoom({ ...base, earlyVotes: { a: 1 }, aheadVotes: [], previous: 'x', revotes: -2, settings: { cardBack: 'gold' } });
    assert.equal(room?.earlyVotes, undefined);
    assert.equal(room?.aheadVotes, undefined);
    assert.equal(room?.previous, undefined);
    assert.equal(room?.revotes, undefined);
    assert.equal(room?.settings.cardBack, 'classic');
  });

  test('a round keeps how often it was voted on and how long it took, within bounds', () => {
    const room = cleanRestoredRoom({
      ...base,
      history: [
        { item: 'a', votes: {}, ts: 1, revotes: 2, ms: 60_000 },
        { item: 'b', votes: {}, ts: 2, revotes: 'x', ms: -5 },
        { item: 'c', votes: {}, ts: 3, revotes: 5_000, ms: 10 ** 12 },
      ],
    });
    assert.deepEqual(room?.history.map(h => [h.revotes, h.ms]), [[2, 60_000], [undefined, undefined], [99, 4 * 60 * 60 * 1000]]);
  });
});
