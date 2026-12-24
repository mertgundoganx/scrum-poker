import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import { DECK_CARDS } from '@/lib/deck';
import { MAX_NAME, MAX_PARTICIPANTS, MAX_QUEUE, MAX_ROOM_NAME, MAX_STORY } from '@/lib/limits';
import {
  canOpenRoom, canOpenStream, canRun, clearVote, connect, createRoom, disconnect, editInQueue, encodeRoomForViewer, isValidUserId,
  joinRoom, kickUser, liveRoom, lockRoom, moveInQueue, react, removeFromQueue, renameStory, requeueStory, resetRound,
  revealVotes, reviveRoom, revoteRound, roomStatus, sanitizeRoomForViewer, setDeckType, setHost, setItem, setKept,
  seatNeedsCookie, setQueue, setSettings, setSpectator, skipStory, softLeave, submitVote, timerAction, unbanOwner,
  type Room,
} from '@/lib/store';

const ADDRESS = '198.51.100.1';

/** The room an action returned; fails the test when it was refused. */
function ok(result: Room | string | null): Room {
  assert.equal(typeof result, 'object', `refused: ${String(result)}`);
  assert.notEqual(result, null);
  return result as Room;
}

/** A room with a connected host and `guests` connected people; ids in seat order. */
function roomWith(guests = 0, deck: Parameters<typeof createRoom>[4] = 'scrum') {
  const host = randomUUID();
  const room = createRoom('Sprint 42', host, 'Host', '🦊', deck, null, MAX_PARTICIPANTS, undefined, ADDRESS);
  connect(room.id, host, ADDRESS);
  const people = [host];
  for (let i = 0; i < guests; i++) {
    const id = randomUUID();
    ok(joinRoom(room.id, { id, name: `Guest ${i + 1}`, avatar: '' }));
    connect(room.id, id, ADDRESS);
    people.push(id);
  }
  return { id: room.id, room, host, people };
}

beforeEach(() => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 });
});
afterEach(() => {
  mock.timers.reset();
});

describe('creating and joining', () => {
  test('the creator is the host, with text cleaned and the avatar one of ours', () => {
    const host = randomUUID();
    const room = createRoom(`  Sprint\u202E 42 ${'x'.repeat(80)}`, host, ` Ay\u200Bla ${'y'.repeat(40)}`, '<img>');
    assert.equal(room.creatorId, host);
    assert.equal(room.name.startsWith('Sprint 42 x'), true);
    assert.equal(Array.from(room.name).length, MAX_ROOM_NAME);
    assert.equal(Array.from(room.participants[host].name).length, MAX_NAME);
    assert.equal(room.participants[host].name.startsWith('Ayla y'), true);
    assert.equal(room.participants[host].avatar, '');
    assert.match(room.id, /^[A-HJ-NP-Z2-9]{8}$/);
  });

  test('the room size stays between 2 and the most a room takes', () => {
    assert.equal(createRoom('a', randomUUID(), 'a', '', 'scrum', null, 0).maxParticipants, 2);
    assert.equal(createRoom('a', randomUUID(), 'a', '', 'scrum', null, 5_000).maxParticipants, MAX_PARTICIPANTS);
  });

  test('joining seats someone; joining again updates their name and keeps their seat', () => {
    const { id, room } = roomWith();
    const guest = randomUUID();
    ok(joinRoom(id, { id: guest, name: 'Baran', avatar: '🐼' }));
    assert.deepEqual(room.participants[guest], { id: guest, name: 'Baran', avatar: '🐼', spectator: false, away: false });
    ok(setSpectator(id, guest, true));
    ok(joinRoom(id, { id: guest, name: 'Baran K.', avatar: 'nope' }));
    assert.equal(room.participants[guest].name, 'Baran K.');
    assert.equal(room.participants[guest].avatar, '');
    assert.equal(room.participants[guest].spectator, true);
    assert.equal(Object.keys(room.participants).length, 2);
  });

  test('a room that does not exist, a full room, a closed room', () => {
    assert.equal(joinRoom('NOSUCHRM', { id: randomUUID(), name: 'x', avatar: '' }), null);

    const host = randomUUID();
    const small = createRoom('Small', host, 'Host', '', 'scrum', null, 2);
    ok(joinRoom(small.id, { id: randomUUID(), name: 'Second', avatar: '' }));
    assert.equal(joinRoom(small.id, { id: randomUUID(), name: 'Third', avatar: '' }), 'full');
    // Someone already seated is not "one more".
    ok(joinRoom(small.id, { id: host, name: 'Host again', avatar: '' }));

    const { id, host: owner, people } = roomWith(1);
    ok(setSettings(id, owner, { closed: true }));
    assert.equal(joinRoom(id, { id: randomUUID(), name: 'Late', avatar: '' }), 'closed');
    ok(joinRoom(id, { id: people[1], name: 'Guest 1', avatar: '' }));
    // The owner key opens a closed room.
    ok(joinRoom(id, { id: randomUUID(), name: 'Owner', avatar: '' }, true));
  });

  test('ids that are object keys in disguise are not ids', () => {
    for (const id of ['__proto__', 'constructor', 'toString', '', 'abc', 5, null, undefined, `${randomUUID()} `, randomUUID().replace(/-/g, '')]) {
      assert.equal(isValidUserId(id), false, String(id));
    }
    assert.equal(isValidUserId(randomUUID()), true);
    assert.equal(isValidUserId(randomUUID().toUpperCase()), true);
  });

  test('a room status never mistakes a prototype key for a member', () => {
    const { id, host } = roomWith();
    assert.equal(roomStatus(id, host), 'member');
    assert.equal(roomStatus(id, 'constructor'), 'outsider');
    assert.equal(roomStatus(id, '__proto__'), 'outsider');
    assert.equal(roomStatus('NOSUCHRM', host), 'missing');
  });
});

describe('what a viewer is sent', () => {
  test('before the reveal: who voted, and only your own card', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, guest, '8'));
    assert.deepEqual(sanitizeRoomForViewer(room, host).votes, { [host]: '5', [guest]: '✓' });
    assert.deepEqual(sanitizeRoomForViewer(room, guest).votes, { [host]: '✓', [guest]: '8' });
    assert.deepEqual(sanitizeRoomForViewer(room, null).votes, { [host]: '✓', [guest]: '✓' });
    assert.deepEqual(sanitizeRoomForViewer(room, randomUUID()).votes, { [host]: '✓', [guest]: '✓' });
  });

  test('after the reveal: every card, with names', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, guest, '8'));
    ok(revealVotes(id, host));
    assert.deepEqual(sanitizeRoomForViewer(room, null).votes, { [host]: '5', [guest]: '8' });
    assert.equal(sanitizeRoomForViewer(room, null).anonymousVotes, undefined);
  });

  test('an anonymous room never says who played which card: a sorted list instead', () => {
    const { id, room, people: [host, a, b] } = roomWith(2);
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, host, '8'));
    ok(submitVote(id, a, '3'));
    ok(submitVote(id, b, '5'));
    ok(revealVotes(id, host));
    const seen = sanitizeRoomForViewer(room, a);
    assert.deepEqual(seen.votes, { [host]: '✓', [a]: '3', [b]: '✓' });
    assert.deepEqual(seen.anonymousVotes, ['3', '5', '8']);
  });

  test('the ban list and the owners stay on the server', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(kickUser(id, host, guest));
    ok(setKept(id, host, true));
    const seen = sanitizeRoomForViewer(room, host) as Room & { owners?: string[] };
    assert.deepEqual(seen.banned, []);
    assert.equal('owners' in seen, false);
    assert.equal(seen.isOwner, true);
    assert.equal(sanitizeRoomForViewer(room, randomUUID()).isOwner, false);
    assert.equal(JSON.stringify(seen).includes(guest), false);
  });

  test('the stream\'s JSON is the same room, and leaves out history and queue it already sent', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setQueue(id, host, ['One', 'Two', 'Three']));
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, guest, '8'));
    ok(revealVotes(id, host));
    ok(resetRound(id, host, 'One', '8'));
    ok(submitVote(id, guest, '13'));

    for (const viewer of [host, guest]) {
      const first = encodeRoomForViewer(room, viewer, { historyKey: null, queue: null });
      assert.deepEqual(JSON.parse(first.json), JSON.parse(JSON.stringify(sanitizeRoomForViewer(room, viewer))));
      const again = JSON.parse(encodeRoomForViewer(room, viewer, first.sent).json);
      assert.equal('history' in again, false);
      assert.equal('queue' in again, false);
      assert.equal(again.votes[guest], viewer === guest ? '13' : '✓');
    }
    const sent = encodeRoomForViewer(room, host, { historyKey: null, queue: null }).sent;
    ok(removeFromQueue(id, host, 0, 'Three'));
    const changed = JSON.parse(encodeRoomForViewer(room, host, sent).json);
    assert.deepEqual(changed.queue, []);
    assert.equal('history' in changed, false);
  });
});

describe('voting and revealing', () => {
  test('only a card of the deck, by someone in the room who is not watching', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    assert.equal(submitVote(id, host, '4'), 'rejected');
    assert.equal(submitVote(id, host, '✓'), 'rejected');
    assert.equal(submitVote(id, randomUUID(), '5'), 'rejected');
    assert.equal(submitVote(id, 'constructor', '5'), 'rejected');
    ok(setSpectator(id, guest, true));
    assert.equal(submitVote(id, guest, '5'), 'spectator');
    assert.deepEqual(room.votes, {});
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, host, '8'));
    assert.deepEqual(room.votes, { [host]: '8' });
    ok(clearVote(id, host));
    assert.deepEqual(room.votes, {});
  });

  test('a custom card typed in another normal form is the same card', () => {
    const { id, room, host } = roomWith();
    ok(setDeckType(id, host, 'custom', ['\u00E9', 'b']));
    ok(submitVote(id, host, 'e\u0301'));
    assert.equal(room.votes[host], '\u00E9');
  });

  test('no vote and no unvote once the countdown runs or the cards are shown', () => {
    const { id, people: [host, guest] } = roomWith(1);
    ok(submitVote(id, host, '5'));
    ok(lockRoom(id, host));
    assert.equal(submitVote(id, guest, '8'), 'round_changed');
    assert.equal(clearVote(id, host), 'round_changed');
    ok(revealVotes(id, guest));
    assert.equal(submitVote(id, guest, '8'), 'round_changed');
    assert.equal(clearVote(id, host), 'round_changed');
  });

  test('a countdown can not start once the cards are shown', () => {
    const { id, host } = roomWith();
    ok(revealVotes(id, host));
    assert.equal(lockRoom(id, host), 'round_changed');
  });

  test('nor after the reveal that ended a countdown', () => {
    const { id, host } = roomWith();
    ok(lockRoom(id, host));
    ok(revealVotes(id, host));
    assert.equal(lockRoom(id, host), 'round_changed');
  });

  test('revealing twice is not an error: every page ends the countdown with a reveal', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(lockRoom(id, host));
    const version = ok(revealVotes(id, host)).version;
    assert.equal(ok(revealVotes(id, guest)).version, version);
    assert.equal(room.revealed, true);
  });

  test('a lock nobody follows with a reveal opens again after 15 seconds', () => {
    const { id, room, host } = roomWith();
    ok(lockRoom(id, host));
    mock.timers.tick(14_999);
    assert.equal(room.locked, true);
    mock.timers.tick(1);
    assert.equal(room.locked, false);
    // Revealed in time: the safety timer does nothing.
    ok(lockRoom(id, host));
    ok(revealVotes(id, host));
    mock.timers.tick(20_000);
    assert.equal(room.revealed, true);
  });

  test('when the host runs the round alone, others can reveal only after the host locked', () => {
    const { id, people: [host, guest] } = roomWith(1);
    ok(setSettings(id, host, { hostRuns: true }));
    assert.equal(revealVotes(id, guest), 'host_only');
    assert.equal(lockRoom(id, guest), 'host_only');
    assert.equal(resetRound(id, guest), 'host_only');
    assert.equal(setQueue(id, guest, ['x']), 'host_only');
    assert.equal(timerAction(id, guest, 'start'), 'host_only');
    ok(lockRoom(id, host));
    ok(revealVotes(id, guest));
  });

  test('while that host is away, the room is not stuck', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setSettings(id, host, { hostRuns: true }));
    assert.equal(canRun(room, guest), false);
    disconnect(id, host, ADDRESS);
    assert.equal(room.participants[host].away, true);
    assert.equal(canRun(room, guest), true);
    ok(revealVotes(id, guest));
  });

  test('auto-reveal locks once everyone present and voting has a card down', () => {
    const { id, room, people: [host, a, b, watcher] } = roomWith(3);
    ok(setSettings(id, host, { autoReveal: true }));
    ok(setSpectator(id, watcher, true));
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, a, '5'));
    assert.equal(room.locked, false);
    disconnect(id, b, ADDRESS); // away: not waited for
    assert.equal(room.locked, false);
    ok(submitVote(id, a, '8'));
    assert.equal(room.locked, true);
  });

  test('turning auto-reveal on when everyone has voted locks at once; the last voter turning spectator too', () => {
    const first = roomWith(1);
    ok(submitVote(first.id, first.people[0], '5'));
    ok(submitVote(first.id, first.people[1], '5'));
    ok(setSettings(first.id, first.host, { autoReveal: true }));
    assert.equal(first.room.locked, true);

    const second = roomWith(1);
    ok(setSettings(second.id, second.host, { autoReveal: true }));
    ok(submitVote(second.id, second.host, '5'));
    ok(setSpectator(second.id, second.people[1], true));
    assert.equal(second.room.locked, true);
  });

  test('nobody voting does not auto-reveal an empty round', () => {
    const { id, room, host } = roomWith();
    ok(setSettings(id, host, { autoReveal: true }));
    ok(setSpectator(id, host, true));
    assert.equal(room.locked, false);
  });

  test('turning spectator takes your card back, unless it was already shown', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(submitVote(id, guest, '5'));
    ok(setSpectator(id, guest, true));
    assert.deepEqual(room.votes, {});
    ok(setSpectator(id, guest, false));
    ok(submitVote(id, guest, '5'));
    ok(revealVotes(id, host));
    ok(setSpectator(id, guest, true));
    assert.deepEqual(room.votes, { [guest]: '5' });
  });
});

describe('rounds and their history', () => {
  test('the next round records the votes with names and takes the next story', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setQueue(id, host, ['Checkout', 'Search']));
    assert.equal(room.currentItem, 'Checkout');
    ok(submitVote(id, host, '5'));
    ok(submitVote(id, guest, '8'));
    ok(revealVotes(id, host));
    ok(resetRound(id, host, 'Checkout', '8'));
    assert.deepEqual(room.history, [{
      item: 'Checkout',
      votes: { [host]: { name: 'Host', card: '5' }, [guest]: { name: 'Guest 1', card: '8' } },
      deckType: 'scrum',
      ts: Date.now(),
      final: '8',
    }]);
    assert.equal(room.currentItem, 'Search');
    assert.deepEqual(room.queue, []);
    assert.deepEqual(room.votes, {});
    assert.equal(room.revealed, false);
    assert.equal(room.locked, false);
  });

  test('a final estimate must be a card of the deck', () => {
    const { id, room, host } = roomWith();
    ok(submitVote(id, host, '5'));
    ok(resetRound(id, host, undefined, '<b>7</b>'));
    assert.equal('final' in room.history[0], false);
  });

  test('a round without votes leaves no trace', () => {
    const { id, room, host } = roomWith();
    ok(setQueue(id, host, ['One', 'Two']));
    ok(resetRound(id, host));
    assert.deepEqual(room.history, []);
    assert.equal(room.currentItem, 'Two');
  });

  test('two clicks on "next round" start one round: the second names a story that is no longer current', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setQueue(id, host, ['One', 'Two', 'Three']));
    ok(resetRound(id, host, 'One'));
    assert.equal(resetRound(id, guest, 'One'), 'round_changed');
    assert.equal(skipStory(id, guest, 'One'), 'round_changed');
    assert.equal(room.currentItem, 'Two');
  });

  test('an anonymous round is recorded as sorted cards under placeholders, without names or ids', () => {
    const { id, room, people: [host, a, b] } = roomWith(2);
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, b, '8'));
    ok(submitVote(id, host, '3'));
    ok(submitVote(id, a, '5'));
    ok(revealVotes(id, host));
    ok(resetRound(id, host));
    assert.deepEqual(room.history[0].votes, { v1: { name: '', card: '3' }, v2: { name: '', card: '5' }, v3: { name: '', card: '8' } });
  });

  test('anonymous voting can not be turned off while the round has votes', () => {
    const { id, room, host } = roomWith();
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, host, '5'));
    assert.equal(setSettings(id, host, { anonymous: false }), 'anonymous_locked');
    assert.equal(room.settings.anonymous, true);
    ok(revoteRound(id, host));
    ok(setSettings(id, host, { anonymous: false }));
    assert.equal(room.settings.anonymous, false);
  });

  test('the history keeps the last 50 rounds', () => {
    const { id, room, host } = roomWith();
    for (let i = 1; i <= 55; i++) {
      ok(setItem(id, host, `Story ${i}`));
      ok(submitVote(id, host, '5'));
      ok(resetRound(id, host));
    }
    assert.equal(room.history.length, 50);
    assert.equal(room.history[0].item, 'Story 6');
    assert.equal(room.history.at(-1)?.item, 'Story 55');
  });

  test('big rounds keep fewer of them: the history stays under its size limit', () => {
    const { id, room, people } = roomWith(MAX_PARTICIPANTS - 1);
    for (let i = 1; i <= 30; i++) {
      ok(setItem(id, people[0], `Story ${i} ${'x'.repeat(MAX_STORY - 12)}`));
      for (const person of people) ok(submitVote(id, person, '13'));
      ok(resetRound(id, people[0]));
    }
    assert.ok(JSON.stringify(room.history).length <= 48_000);
    assert.ok(room.history.length < 30);
    assert.equal(room.history.at(-1)?.item.startsWith('Story 30 '), true);
  });

  test('re-vote clears the votes and keeps the story; nothing is recorded', () => {
    const { id, room, host } = roomWith();
    ok(setItem(id, host, 'Checkout'));
    ok(submitVote(id, host, '5'));
    ok(revealVotes(id, host));
    ok(revoteRound(id, host));
    assert.equal(room.currentItem, 'Checkout');
    assert.deepEqual(room.votes, {});
    assert.equal(room.revealed, false);
    assert.deepEqual(room.history, []);
  });

  test('skipping puts the story at the end of the queue', () => {
    const { id, room, host } = roomWith();
    ok(setQueue(id, host, ['One', 'Two']));
    ok(submitVote(id, host, '5'));
    ok(skipStory(id, host, 'One'));
    assert.equal(room.currentItem, 'Two');
    assert.deepEqual(room.queue, ['One']);
    assert.deepEqual(room.votes, {});
    assert.deepEqual(room.history, []);
  });
});

describe('the story queue', () => {
  test('replace, append, and clearing (which clears the current story too)', () => {
    const { id, room, host } = roomWith();
    ok(setQueue(id, host, [' One ', '', 'Two', '\u200B']));
    assert.equal(room.currentItem, 'One');
    assert.deepEqual(room.queue, ['Two']);
    ok(setQueue(id, host, ['Three'], 'append'));
    assert.deepEqual(room.queue, ['Two', 'Three']);
    ok(setQueue(id, host, ['Four']));
    assert.equal(room.currentItem, 'One');
    assert.deepEqual(room.queue, ['Four']);
    ok(setQueue(id, host, []));
    assert.equal(room.currentItem, '');
    assert.deepEqual(room.queue, []);
  });

  test('holds at most 100 stories, each cut to the story limit', () => {
    const { id, room, host } = roomWith();
    ok(setItem(id, host, 'Current'));
    ok(setQueue(id, host, Array.from({ length: 150 }, (_, i) => `Story ${i} ${'x'.repeat(200)}`)));
    assert.equal(room.queue.length, MAX_QUEUE);
    assert.equal(Array.from(room.queue[0]).length, MAX_STORY);
    ok(setQueue(id, host, ['One more'], 'append'));
    assert.equal(room.queue.length, MAX_QUEUE);
    assert.equal(requeueStory(id, host, 'Again'), 'rejected');
  });

  test('remove, move and edit follow the story when the queue moved on, and say when it is gone', () => {
    const { id, room, host } = roomWith();
    ok(setItem(id, host, 'Current'));
    ok(setQueue(id, host, ['A', 'B', 'C', 'D']));
    // The page thought B was at 0 (someone removed A meanwhile: here it is at 1).
    ok(removeFromQueue(id, host, 0, 'B'));
    assert.deepEqual(room.queue, ['A', 'C', 'D']);
    ok(moveInQueue(id, host, 2, 0, 'D'));
    assert.deepEqual(room.queue, ['D', 'A', 'C']);
    ok(moveInQueue(id, host, 0, 99, 'D'));
    assert.deepEqual(room.queue, ['A', 'C', 'D']);
    ok(editInQueue(id, host, 5, ' C, clearer ', 'C'));
    assert.deepEqual(room.queue, ['A', 'C, clearer', 'D']);
    assert.equal(removeFromQueue(id, host, 0, 'B'), 'item_gone');
    assert.equal(moveInQueue(id, host, 0, 1, 'B'), 'item_gone');
    assert.equal(editInQueue(id, host, 0, 'x', 'B'), 'item_gone');
    assert.equal(removeFromQueue(id, host, 9), 'item_gone');
    assert.equal(removeFromQueue(id, host, -1), 'item_gone');
    assert.equal(removeFromQueue(id, host, 0.5), 'item_gone');
    assert.equal(moveInQueue(id, host, 0, 0.5), 'rejected');
    assert.equal(editInQueue(id, host, 0, '  '), 'rejected');
  });

  test('renaming the current story keeps the votes; there must be a story to rename', () => {
    const { id, room, host } = roomWith();
    assert.equal(renameStory(id, host, 'New'), 'item_gone');
    ok(setItem(id, host, 'Old'));
    ok(submitVote(id, host, '5'));
    ok(renameStory(id, host, ' New '));
    assert.equal(room.currentItem, 'New');
    assert.deepEqual(room.votes, { [host]: '5' });
    assert.equal(renameStory(id, host, ' \u200B '), 'rejected');
  });

  test('estimating again: the current story when there is none, else next in the queue', () => {
    const { id, room, host } = roomWith();
    ok(requeueStory(id, host, 'First'));
    assert.equal(room.currentItem, 'First');
    ok(requeueStory(id, host, 'Second'));
    assert.deepEqual(room.queue, ['Second']);
  });
});

describe('the host', () => {
  test('only the host changes the deck, the settings, the host and who stays', () => {
    const { id, people: [host, guest, other] } = roomWith(2);
    assert.equal(setDeckType(id, guest, 'tshirt'), 'host_only');
    assert.equal(setSettings(id, guest, { closed: true }), 'host_only');
    assert.equal(setHost(id, guest, guest), 'host_only');
    assert.equal(kickUser(id, guest, other), 'host_only');
    assert.equal(setKept(id, guest, true), 'host_only');
    ok(setHost(id, host, guest));
    assert.equal(setDeckType(id, host, 'tshirt'), 'host_only');
    ok(setDeckType(id, guest, 'tshirt'));
  });

  test('the host role goes only to someone else in the room', () => {
    const { id, host } = roomWith();
    assert.equal(setHost(id, host, host), 'rejected');
    assert.equal(setHost(id, host, randomUUID()), 'rejected');
    assert.equal(setHost(id, host, 'constructor'), 'rejected');
  });

  test('a new deck clears the votes, and is not changed while cards are being shown', () => {
    const { id, room, host } = roomWith();
    ok(submitVote(id, host, '5'));
    ok(setDeckType(id, host, 'custom', [' S ', 'S', 'M', '✓', 'LONGER']));
    assert.deepEqual(room.customCards, ['S', 'M', 'LONG']);
    assert.deepEqual(room.votes, {});
    ok(setDeckType(id, host, 'fibonacci', ['ignored']));
    assert.equal(room.customCards, null);
    ok(lockRoom(id, host));
    assert.equal(setDeckType(id, host, 'tshirt'), 'round_changed');
    ok(revealVotes(id, host));
    assert.equal(setDeckType(id, host, 'tshirt'), 'round_changed');
    assert.deepEqual(DECK_CARDS.fibonacci.includes('21'), true);
  });

  test('someone removed is banned, their vote goes, and they can not come back', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(submitVote(id, guest, '5'));
    assert.equal(kickUser(id, host, host), 'rejected');
    assert.equal(kickUser(id, host, randomUUID()), 'rejected');
    ok(kickUser(id, host, guest));
    assert.equal(guest in room.participants, false);
    assert.deepEqual(room.votes, {});
    assert.equal(roomStatus(id, guest), 'banned');
    assert.equal(joinRoom(id, { id: guest, name: 'Back', avatar: '' }), 'banned');
  });

  test('a host without the owner key can not remove an owner; the key lets its holder back in', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setKept(id, host, true));
    ok(setHost(id, host, guest));
    assert.equal(kickUser(id, guest, host), 'rejected');
    assert.equal(setKept(id, guest, false), 'rejected');

    // Removed before they showed the key on this device: the key undoes it.
    const device = randomUUID();
    ok(joinRoom(id, { id: device, name: 'Laptop', avatar: '' }));
    ok(kickUser(id, guest, device));
    assert.equal(joinRoom(id, { id: device, name: 'Laptop', avatar: '' }), 'banned');
    ok(joinRoom(id, { id: device, name: 'Laptop', avatar: '' }, true));
    assert.equal(room.owners?.includes(device), true);
    // Arriving with the key, they are the host again.
    assert.equal(room.creatorId, device);

    const other = randomUUID();
    ok(joinRoom(id, { id: other, name: 'Other', avatar: '' }));
    ok(kickUser(id, device, other));
    unbanOwner(id, [other]);
    ok(joinRoom(id, { id: other, name: 'Other', avatar: '' }));
  });

  test('an owner arriving takes the host role from someone without the key, not from another owner', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setKept(id, host, true));
    ok(setHost(id, host, guest));
    const second = randomUUID();
    ok(joinRoom(id, { id: second, name: 'Owner 2', avatar: '' }, true));
    assert.equal(room.creatorId, second);
    const third = randomUUID();
    ok(joinRoom(id, { id: third, name: 'Owner 3', avatar: '' }, true));
    assert.equal(room.creatorId, second);
    // A reload of an owner who handed the role on does not take it back.
    ok(setHost(id, second, guest));
    ok(joinRoom(id, { id: second, name: 'Owner 2', avatar: '' }, true));
    assert.equal(room.creatorId, guest);
  });

  test('stopping to keep a room drops its owners', () => {
    const { id, room, host } = roomWith();
    ok(setKept(id, host, true));
    assert.deepEqual(room.owners, [host]);
    ok(setKept(id, host, false));
    assert.equal(room.kept, false);
    assert.deepEqual(room.owners, []);
  });

  test('reactions: one of the six, at someone else in the room, unless turned off', () => {
    const { id, people: [host, guest] } = roomWith(1);
    assert.equal(react(id, guest, '🎉', host), true);
    assert.equal(react(id, guest, '🎉', null), true);
    assert.equal(react(id, guest, '💩', host), false);
    assert.equal(react(id, guest, '🎉', guest), false);
    assert.equal(react(id, guest, '🎉', randomUUID()), false);
    assert.equal(react(id, randomUUID(), '🎉', host), false);
    ok(setSettings(id, host, { reactions: false }));
    assert.equal(react(id, guest, '🎉', host), false);
  });
});

describe('presence', () => {
  test('a seat whose page never connects is freed after 30 seconds', () => {
    const { id, room } = roomWith();
    const ghost = randomUUID();
    ok(joinRoom(id, { id: ghost, name: 'Ghost', avatar: '' }));
    mock.timers.tick(29_999);
    assert.equal(ghost in room.participants, true);
    mock.timers.tick(1);
    assert.equal(ghost in room.participants, false);
  });

  test('losing the connection marks someone away; they are removed after 90 seconds unless they come back', () => {
    const { id, room, people: [, guest] } = roomWith(1);
    disconnect(id, guest, ADDRESS);
    assert.equal(room.participants[guest].away, true);
    mock.timers.tick(60_000);
    connect(id, guest, ADDRESS);
    assert.equal(room.participants[guest].away, false);
    mock.timers.tick(120_000);
    assert.equal(guest in room.participants, true);

    disconnect(id, guest, ADDRESS);
    mock.timers.tick(89_999);
    assert.equal(guest in room.participants, true);
    mock.timers.tick(1);
    assert.equal(guest in room.participants, false);
  });

  test('several tabs share one seat: away only when the last one closes', () => {
    const { id, room, people: [, guest] } = roomWith(1);
    connect(id, guest, ADDRESS);
    disconnect(id, guest, ADDRESS);
    assert.equal(room.participants[guest].away, false);
    disconnect(id, guest, ADDRESS);
    assert.equal(room.participants[guest].away, true);
  });

  test('closing the tab shortens the wait to 15 seconds; a reload joins again in time', () => {
    const { id, room, people: [, guest, reloader] } = roomWith(2);
    for (const person of [guest, reloader]) {
      softLeave(id, person);
      disconnect(id, person, ADDRESS);
    }
    mock.timers.tick(5_000);
    ok(joinRoom(id, { id: reloader, name: 'Guest 2', avatar: '' }));
    connect(id, reloader, ADDRESS);
    mock.timers.tick(10_000);
    assert.equal(guest in room.participants, false);
    assert.equal(reloader in room.participants, true);
    assert.equal(room.participants[reloader].away, false);
  });

  test('when the host leaves for good, the role passes to someone present and voting', () => {
    const { id, room, people: [host, watcher, away, voter] } = roomWith(3);
    ok(setSpectator(id, watcher, true));
    disconnect(id, away, ADDRESS);
    ok(submitVote(id, host, '5'));
    disconnect(id, host, ADDRESS);
    mock.timers.tick(90_000);
    assert.equal(host in room.participants, false);
    assert.equal(room.creatorId, voter);
    assert.deepEqual(room.votes, {});
  });

  test('someone leaving can complete an auto-reveal round', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    ok(setSettings(id, host, { autoReveal: true }));
    ok(submitVote(id, host, '5'));
    softLeave(id, guest);
    disconnect(id, guest, ADDRESS);
    // Away people are not waited for, so the round locked when the guest went away.
    assert.equal(room.locked, false);
    mock.timers.tick(15_000);
    assert.equal(guest in room.participants, false);
    assert.equal(room.locked, true);
  });

  test('an emptied room is deleted after an hour, an unused one after ten minutes', () => {
    const used = roomWith();
    ok(setItem(used.id, used.host, 'Story'));
    const unused = roomWith();
    for (const { id, host } of [used, unused]) disconnect(id, host, ADDRESS);
    mock.timers.tick(90_000);
    assert.notEqual(liveRoom(used.id), null);
    assert.notEqual(liveRoom(unused.id), null);
    mock.timers.tick(10 * 60_000);
    assert.equal(liveRoom(unused.id), null);
    assert.notEqual(liveRoom(used.id), null);
    mock.timers.tick(50 * 60_000);
    assert.equal(liveRoom(used.id), null);
  });

  test('someone coming back to an emptied room keeps it', () => {
    const { id, host } = roomWith();
    ok(setItem(id, host, 'Story'));
    disconnect(id, host, ADDRESS);
    mock.timers.tick(30 * 60_000);
    const back = randomUUID();
    ok(joinRoom(id, { id: back, name: 'Back', avatar: '' }));
    connect(id, back, ADDRESS);
    mock.timers.tick(2 * 60 * 60_000);
    assert.notEqual(liveRoom(id), null);
  });

  test('one person opens at most five event streams', () => {
    const { id, host } = roomWith();
    const address = '203.0.113.5';
    for (let i = 0; i < 4; i++) {
      assert.equal(canOpenStream(id, host, address), true);
      connect(id, host, address);
    }
    assert.equal(canOpenStream(id, host, address), false);
    disconnect(id, host, address);
    assert.equal(canOpenStream(id, host, address), true);
  });

  test('one address holds at most a hundred, whoever they belong to', () => {
    const address = '203.0.113.6';
    const { id } = roomWith();
    const people = Array.from({ length: 25 }, () => randomUUID());
    for (const person of people) {
      for (let i = 0; i < 4; i++) connect(id, person, address);
    }
    assert.equal(canOpenStream(id, randomUUID(), address), false);
    assert.equal(canOpenStream(id, randomUUID(), '203.0.113.7'), true);
    disconnect(id, people[0], address);
    assert.equal(canOpenStream(id, randomUUID(), address), true);
  });
});

describe('the shared timer', () => {
  test('start, stop and reset add up the running time', () => {
    const { id, room, host } = roomWith();
    ok(timerAction(id, host, 'start'));
    mock.timers.tick(5_000);
    ok(timerAction(id, host, 'start')); // already running: no restart
    mock.timers.tick(5_000);
    ok(timerAction(id, host, 'stop'));
    assert.equal(room.timerStartedAt, null);
    assert.equal(room.timerAccumMs, 10_000);
    ok(timerAction(id, host, 'start'));
    mock.timers.tick(2_000);
    ok(timerAction(id, host, 'stop'));
    assert.equal(room.timerAccumMs, 12_000);
    ok(timerAction(id, host, 'reset'));
    assert.equal(room.timerAccumMs, 0);
  });

  test('a countdown is one of the offered lengths and starts at once; 0 counts up again', () => {
    const { id, room, host } = roomWith();
    assert.equal(timerAction(id, host, 'limit', 61_000), 'rejected');
    assert.equal(timerAction(id, host, 'limit', -60_000), 'rejected');
    ok(timerAction(id, host, 'limit', 120_000));
    assert.equal(room.timerLimitMs, 120_000);
    assert.equal(room.timerStartedAt, Date.now());
    ok(timerAction(id, host, 'limit', 0));
    assert.equal(room.timerLimitMs, null);
    assert.equal(room.timerStartedAt, null);
  });
});

describe('a kept room opened again', () => {
  const kept = (id: string) => ({
    id, name: 'Team Rocket', deckType: 'tshirt', customCards: [], autoReveal: true, anonymous: false, hostRuns: false,
    reactions: true, issueUrl: 'https://example.atlassian.net/browse/{key}', queue: ['Next up'],
    finals: [{ item: 'Done before', final: 'M', ts: 1_700_000_000_000 }],
  });

  test('has its setup and results, nobody in it, and the first to join is its host', () => {
    assert.equal(reviveRoom(kept('KEPTAAAA')), true);
    const room = liveRoom('KEPTAAAA')!;
    assert.equal(room.name, 'Team Rocket');
    assert.equal(room.deckType, 'tshirt');
    assert.equal(room.settings.autoReveal, true);
    assert.equal(room.settings.issueUrl, 'https://example.atlassian.net/browse/{key}');
    // The first story waiting is on the table, as when stories are added to an empty room.
    assert.equal(room.currentItem, 'Next up');
    assert.deepEqual(room.queue, []);
    assert.deepEqual(room.history, [{ item: 'Done before', votes: {}, deckType: 'tshirt', ts: 1_700_000_000_000, final: 'M' }]);
    assert.equal(room.kept, true);
    assert.equal(room.creatorId, '');
    const first = randomUUID();
    ok(joinRoom('KEPTAAAA', { id: first, name: 'First', avatar: '' }));
    assert.equal(room.creatorId, first);
  });

  test('is gone again in ten minutes if nobody joins', () => {
    assert.equal(reviveRoom(kept('KEPTBBBB')), true);
    mock.timers.tick(10 * 60_000);
    assert.equal(liveRoom('KEPTBBBB'), null);
  });

  test('a record without a usable code is not opened', () => {
    assert.equal(reviveRoom(kept('bad code')), false);
  });
});

describe('what a security review found', () => {
  test('a revealed anonymous card stays on the table when its player is removed or leaves', () => {
    const { id, room, people: [host, a, b] } = roomWith(2);
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, host, '3'));
    ok(submitVote(id, a, '13'));
    ok(submitVote(id, b, '5'));
    ok(revealVotes(id, host));
    assert.deepEqual(sanitizeRoomForViewer(room, host).anonymousVotes, ['13', '3', '5']);
    // Were the card to go with its player, the one that vanished would be theirs.
    ok(kickUser(id, host, a));
    assert.deepEqual(sanitizeRoomForViewer(room, host).anonymousVotes, ['13', '3', '5']);
    disconnect(id, b, ADDRESS);
    softLeave(id, b);
    mock.timers.tick(15_000);
    assert.equal(b in room.participants, false);
    assert.deepEqual(sanitizeRoomForViewer(room, host).anonymousVotes, ['13', '3', '5']);
    // The next round starts clean.
    ok(resetRound(id, host));
    assert.deepEqual(room.votes, {});
  });

  test('a card not yet revealed, or revealed under its name, still goes with its player', () => {
    const { id, room, people: [host, a, b] } = roomWith(2);
    ok(setSettings(id, host, { anonymous: true }));
    ok(submitVote(id, a, '13'));
    ok(kickUser(id, host, a));
    assert.deepEqual(room.votes, {});
    ok(setSettings(id, host, { anonymous: false }));
    ok(submitVote(id, host, '3'));
    ok(submitVote(id, b, '5'));
    ok(revealVotes(id, host));
    ok(kickUser(id, host, b));
    assert.deepEqual(room.votes, { [host]: '3' });
  });

  test('a seat that lapsed still needs its cookie: nobody else takes the id', () => {
    const { id, room, people: [host, guest] } = roomWith(1);
    const stranger = randomUUID();
    assert.equal(seatNeedsCookie(room, host), true);
    assert.equal(seatNeedsCookie(room, guest), true);
    assert.equal(seatNeedsCookie(room, stranger), false);
    disconnect(id, guest, ADDRESS);
    softLeave(id, guest);
    mock.timers.tick(15_000);
    assert.equal(guest in room.participants, false);
    assert.equal(seatNeedsCookie(room, guest), true);
    assert.equal(seatNeedsCookie(room, stranger), false);
    // Another room knows nothing of it.
    assert.equal(seatNeedsCookie(roomWith().room, guest), false);
  });

  test('a network of addresses opens only so many rooms, each address staying under its own cap', () => {
    const site = (n: number) => `2001:db8:77:${n.toString(16)}::/64`;
    let opened = 0;
    for (let n = 0; n < 10 && canOpenRoom(site(n)); n++) {
      for (let i = 0; i < 19 && canOpenRoom(site(n)); i++) {
        createRoom('r', randomUUID(), 'h', '', 'scrum', null, MAX_PARTICIPANTS, undefined, site(n));
        opened++;
      }
    }
    assert.equal(opened, 100);
    assert.equal(canOpenRoom(site(99)), false);
    assert.equal(canOpenRoom('2001:db8:78:1::/64'), true);
  });

  test('a network of addresses holds only so many streams, each address staying under its own cap', () => {
    const site = (n: number) => `2001:db8:79:${n.toString(16)}::/64`;
    let open = 0;
    for (let n = 0; n < 8; n++) {
      const { id } = roomWith();
      for (let p = 0; p < 18; p++) {
        const person = randomUUID();
        for (let i = 0; i < 5; i++) {
          if (!canOpenStream(id, person, site(n))) continue;
          connect(id, person, site(n));
          open++;
        }
      }
    }
    assert.equal(open, 500);
    assert.equal(canOpenStream(roomWith().id, randomUUID(), site(50)), false);
    assert.equal(canOpenStream(roomWith().id, randomUUID(), '2001:db8:7a:1::/64'), true);
  });
});
