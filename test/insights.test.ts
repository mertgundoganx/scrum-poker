import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DECK_CARDS, type DeckType } from '@/lib/deck';
import { compareRounds, debatedStories, formatDuration, referenceStories, storyTimes } from '@/lib/room/insights';
import type { RoundHistory } from '@/lib/store';

let clock = 0;
function round(item: string, cards: string[], more: Partial<RoundHistory> = {}, deckType: DeckType = 'scrum'): RoundHistory {
  return { item, votes: Object.fromEntries(cards.map((card, i) => [`v${i + 1}`, { name: '', card }])), deckType, ts: ++clock, ...more };
}

describe('the stories a team was furthest apart on', () => {
  test('voted on again comes first, then the widest spread; close rounds are left out', () => {
    const history = [
      round('Login', ['3', '5']),
      round('Search', ['2', '13']),
      round('Refunds', ['5', '8'], { revotes: 2 }),
      round('Export', ['1', '3', '5']),
      round('Agreed', ['5', '5']),
    ];
    assert.deepEqual(debatedStories(history), [
      { index: 2, item: 'Refunds', low: '5', high: '8', revotes: 2 },
      { index: 1, item: 'Search', low: '2', high: '13', revotes: 0 },
      { index: 3, item: 'Export', low: '1', high: '5', revotes: 0 },
    ]);
    assert.deepEqual(debatedStories(history, 1).map(s => s.item), ['Refunds']);
  });

  test('? and ☕ are no estimates; a round of only those says nothing', () => {
    assert.deepEqual(debatedStories([round('a', ['?', '☕'], { revotes: 1 }), round('b', ['?', '1', '8'])]), [
      { index: 1, item: 'b', low: '1', high: '8', revotes: 0 },
    ]);
  });

  test('sizes are compared in their order, and a custom deck by its numbers', () => {
    assert.deepEqual(debatedStories([round('a', ['XL', 'S', 'M'], {}, 'tshirt')]).map(s => [s.low, s.high]), [['S', 'XL']]);
    // A custom deck's cards aren't recorded: two different numbers count as apart only after a re-vote.
    assert.deepEqual(debatedStories([round('a', ['10', '40'], {}, 'custom')]), []);
    assert.deepEqual(debatedStories([round('a', ['10', '40'], { revotes: 1 }, 'custom')]).map(s => [s.low, s.high]), [['10', '40']]);
  });

  test('later rounds first among equals', () => {
    assert.deepEqual(debatedStories([round('a', ['1', '5']), round('b', ['1', '5'])]).map(s => s.item), ['b', 'a']);
  });
});

describe('how long stories take', () => {
  test('the median and the total of the rounds that recorded a time', () => {
    assert.equal(storyTimes([round('a', ['1'])]), null);
    assert.deepEqual(storyTimes([round('a', ['1'], { ms: 60_000 }), round('b', ['1']), round('c', ['1'], { ms: 600_000 }), round('d', ['1'], { ms: 120_000 })]),
      { medianMs: 120_000, totalMs: 780_000, rounds: 3 });
    assert.equal(storyTimes([round('a', ['1'], { ms: 60_000 }), round('b', ['1'], { ms: 120_000 })])?.medianMs, 90_000);
  });

  test('durations read as seconds, minutes, hours', () => {
    assert.equal(formatDuration(42_400), '42 s');
    assert.equal(formatDuration(59_600), '1 min');
    assert.equal(formatDuration(150_000), '3 min');
    assert.equal(formatDuration(3_600_000), '1 h');
    assert.equal(formatDuration(4_800_000), '1 h 20 min');
  });
});

describe('earlier stories to compare a new one with', () => {
  const cards = DECK_CARDS.scrum;

  test('by the estimate they got, newest first, a few per card', () => {
    const history = [
      round('Login', ['3', '5'], { final: '5' }),
      round('Search', ['8', '8']),
      round('Export', ['5'], { final: '5' }),
      round('Refunds', ['5', '8'], { final: '5' }),
      round('Invoices', ['3', '5'], { final: '5' }),
    ];
    const refs = referenceStories(history, cards);
    assert.deepEqual(refs.get('5'), ['Invoices', 'Refunds', 'Export']);
    // Everyone on one card is an agreed estimate too.
    assert.deepEqual(refs.get('8'), ['Search']);
    assert.equal(refs.has('3'), false);
    assert.deepEqual(referenceStories(history, cards, 1).get('5'), ['Invoices']);
  });

  test('rounds without a story or an agreed estimate say nothing, and a story is listed once', () => {
    const history = [
      round('', ['5', '5']),
      round('Open', ['3', '8']),
      round('Alone', ['5']),
      round('Twice', ['5'], { final: '5' }),
      round('Twice', ['5'], { final: '5' }),
      round('Unsure', ['?', '?']),
      round('Old deck', ['XL'], { final: 'XL' }),
    ];
    assert.deepEqual([...referenceStories(history, cards)], [['5', ['Twice']]]);
  });
});

describe('a second vote against the first', () => {
  const cards = DECK_CARDS.scrum;

  test('closer, wider or the same, and who changed their card', () => {
    assert.deepEqual(compareRounds({ a: '3', b: '13', c: '5' }, { a: '5', b: '8', c: '5' }, cards, false), {
      before: { low: '3', high: '13', steps: 3 }, after: { low: '5', high: '8', steps: 1 }, trend: 'closer', changed: 2,
    });
    assert.equal(compareRounds({ a: '5', b: '8' }, { a: '3', b: '13' }, cards, false)?.trend, 'wider');
    assert.equal(compareRounds({ a: '5', b: '8' }, { a: '8', b: '5' }, cards, false)?.trend, 'same');
    assert.equal(compareRounds({ a: '5', b: '8' }, { a: '5', b: '5' }, cards, false)?.after.steps, 0);
  });

  test('someone new, or someone who did not vote again, did not change a card', () => {
    assert.equal(compareRounds({ a: '5', b: '8' }, { a: '5', c: '13' }, cards, false)?.changed, 0);
  });

  test('an anonymous room has no ids to compare', () => {
    assert.equal(compareRounds({ v1: '3', v2: '8' }, { a: '5', b: '5' }, cards, true)?.changed, null);
  });

  test('nothing to compare without an estimate on both sides', () => {
    assert.equal(compareRounds({ a: '?' }, { a: '5' }, cards, false), null);
    assert.equal(compareRounds({ a: '5' }, {}, cards, false), null);
  });

  test('sizes compare in their order', () => {
    assert.equal(compareRounds({ a: 'S', b: 'XL' }, { a: 'M', b: 'L' }, DECK_CARDS.tshirt, false)?.trend, 'closer');
  });
});
