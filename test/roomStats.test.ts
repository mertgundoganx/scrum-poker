import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { calcStats, formatNum, freqEntries, median, numericVotes, roundResult, roundView, sessionStats } from '@/lib/room/stats';
import type { Room, RoundHistory } from '@/lib/store';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const C = '33333333-3333-4333-8333-333333333333';
const D = '44444444-4444-4444-8444-444444444444';
const NAMES: Record<string, string> = { [A]: 'Ayla', [B]: 'Baran', [C]: 'Cem', [D]: 'Deniz' };

/** A room with these votes, as the page gets it after (or before) a reveal. */
function room(votes: Record<string, string>, changes: Partial<Room> = {}): Room {
  return {
    id: 'ABCD2345', name: 'Sprint', creatorId: A, deckType: 'scrum', customCards: null, maxParticipants: 50,
    participants: Object.fromEntries(Object.entries(NAMES).map(([id, name]) => [id, { id, name, avatar: '' }])),
    currentItem: 'Checkout', votes, revealed: true, locked: true, createdAt: 0, history: [], queue: [],
    timerStartedAt: null, timerAccumMs: 0, banned: [],
    settings: { autoReveal: false, anonymous: false, hostRuns: false, closed: false, reactions: true, issueUrl: '', cardBack: 'classic' },
    version: 1,
    ...changes,
  };
}

/** A recorded round: cards by the people above, in order. */
function round(cards: string[], changes: Partial<RoundHistory> = {}): RoundHistory {
  const ids = [A, B, C, D];
  return {
    item: 'Story', deckType: 'scrum', ts: 0,
    votes: Object.fromEntries(cards.map((card, i) => [ids[i], { name: NAMES[ids[i]], card }])),
    ...changes,
  };
}

describe('small numbers', () => {
  test('median', () => {
    assert.equal(median([]), null);
    assert.equal(median([5]), 5);
    assert.equal(median([8, 1, 3]), 3);
    assert.equal(median([8, 1, 3, 5]), 4);
    assert.equal(median([13, 2, 100]), 13);
  });

  test('formatNum: whole numbers as they are, others with one decimal', () => {
    assert.equal(formatNum(5), '5');
    assert.equal(formatNum(6.5), '6.5');
    assert.equal(formatNum(4.333), '4.3');
    assert.equal(formatNum(0), '0');
  });

  test('numericVotes: ½ is a half; ?, ☕ and sizes do not count', () => {
    assert.deepEqual(numericVotes(round(['½', '?', '8', '☕'])), [0.5, 8]);
    assert.deepEqual(numericVotes(round(['S', 'M'])), []);
    assert.deepEqual(numericVotes(round(['0', '0'])), [0, 0]);
  });

  test('freqEntries: most played first; on a tie ? and ☕ come last', () => {
    assert.deepEqual(freqEntries(['5', '8', '8', '5', '8']), [['8', 3], ['5', 2]]);
    assert.deepEqual(freqEntries(['?', 'M', '☕', 'L']), [['M', 1], ['L', 1], ['?', 1], ['☕', 1]]);
    assert.deepEqual(freqEntries(['?', '?', 'M']), [['?', 2], ['M', 1]]);
    assert.deepEqual(freqEntries([]), []);
  });
});

describe('calcStats', () => {
  test('nothing played: nothing to show', () => {
    assert.equal(calcStats({}, 'scrum'), null);
  });

  test('a numeric round: average, lowest, highest, median', () => {
    assert.deepEqual(calcStats({ a: '3', b: '5', c: '8', d: '13' }, 'scrum'), {
      type: 'numeric', avg: '7.3', min: 3, max: 13, median: 6.5, allNumeric: true,
    });
    assert.deepEqual(calcStats({ a: '½', b: '1' }, 'scrum'), {
      type: 'numeric', avg: '0.8', min: 0.5, max: 1, median: 0.75, allNumeric: true,
    });
  });

  test('? and ☕ are left out of the numbers, and noted', () => {
    assert.deepEqual(calcStats({ a: '5', b: '?', c: '8', d: '☕' }, 'fibonacci'), {
      type: 'numeric', avg: '6.5', min: 5, max: 8, median: 6.5, allNumeric: false,
    });
  });

  test('only ? and ☕: a count of each', () => {
    assert.deepEqual(calcStats({ a: '?', b: '☕', c: '?' }, 'scrum'), {
      type: 'freq', top: [['?', 2], ['☕', 1]], tshirtAvg: null, tshirtMin: null, tshirtMax: null,
    });
  });

  test('T-shirt sizes: the nearest size to the average, the smallest and the largest', () => {
    assert.deepEqual(calcStats({ a: 'S', b: 'M', c: 'XL', d: '?' }, 'tshirt'), {
      type: 'freq', top: [['S', 1], ['M', 1], ['XL', 1], ['?', 1]], tshirtAvg: 'M', tshirtMin: 'S', tshirtMax: 'XL',
    });
    assert.deepEqual(calcStats({ a: '?', b: '☕' }, 'tshirt'), {
      type: 'freq', top: [['?', 1], ['☕', 1]], tshirtAvg: null, tshirtMin: null, tshirtMax: null,
    });
  });

  test('a custom deck is numeric only when every real card is a number', () => {
    assert.equal(calcStats({ a: '10', b: '20' }, 'custom')?.type, 'numeric');
    assert.deepEqual(calcStats({ a: '10', b: 'Big' }, 'custom'), {
      type: 'freq', top: [['10', 1], ['Big', 1]], tshirtAvg: null, tshirtMin: null, tshirtMax: null,
    });
  });
});

describe('roundResult', () => {
  test('the average for numbers, the nearest size for T-shirts, the most played card otherwise', () => {
    assert.equal(roundResult(round(['3', '5', '8'])), '5.3');
    assert.equal(roundResult(round(['5', '?', '5'])), '5.0');
    // The average of the sizes, not the most played: S, L, L lie nearest M.
    assert.equal(roundResult(round(['S', 'L', 'L'], { deckType: 'tshirt' })), 'M');
    assert.equal(roundResult(round(['L', 'L', 'XL'], { deckType: 'tshirt' })), 'L');
    // Halfway between two sizes is the smaller one.
    // Halfway between two sizes it is the larger, as halfway between two numbers.
    assert.equal(roundResult(round(['S', 'XL'], { deckType: 'tshirt' })), 'L');
    assert.equal(roundResult(round(['Big', 'Big', 'Tiny'], { deckType: 'custom' })), 'Big');
    assert.equal(roundResult(round(['?', '?', 'Tiny'], { deckType: 'custom' })), 'Tiny');
    assert.equal(roundResult(round(['?', '☕'])), '?');
    assert.equal(roundResult(round([])), '');
  });
});

describe('roundView', () => {
  test('before the reveal: who votes and who has, nothing about the cards', () => {
    const view = roundView(room({ [A]: '5', [B]: '✓' }, {
      revealed: false,
      participants: { [A]: { id: A, name: 'Ayla', avatar: '' }, [B]: { id: B, name: 'Baran', avatar: '' }, [C]: { id: C, name: 'Cem', avatar: '', spectator: true } },
    }), A);
    assert.equal(view.myVote, '5');
    assert.equal(view.votedCount, 2);
    assert.equal(view.voters.length, 2);
    assert.equal(view.allVoted, true);
    assert.equal(view.stats, null);
    assert.equal(view.isConsensus, false);
    assert.equal(view.suggested, null);
    assert.equal(view.heroValue, null);
    assert.deepEqual(view.finalOptions, []);
    assert.equal(view.isCreator, true);
    assert.equal(view.isMeSpectator, false);
    assert.equal(roundView(room({}, { revealed: false }), C).isCreator, false);
  });

  test('everyone on one card is consensus, and that card is the headline as it was played', () => {
    const view = roundView(room({ [A]: '½', [B]: '½' }), A);
    assert.equal(view.isConsensus, true);
    assert.equal(view.heroValue, '½');
    assert.deepEqual(view.finalOptions, ['½']);
  });

  test('one vote is not a consensus; neither is agreeing on ? or with a ? among the cards', () => {
    assert.equal(roundView(room({ [A]: '5' }), A).isConsensus, false);
    assert.equal(roundView(room({ [A]: '?', [B]: '?' }), A).isConsensus, false);
    assert.equal(roundView(room({ [A]: '5', [B]: '5', [C]: '?' }), A).isConsensus, false);
    assert.equal(roundView(room({ [A]: 'M', [B]: 'M' }, { deckType: 'tshirt' }), A).isConsensus, true);
    assert.equal(roundView(room({ [A]: '☕', [B]: '☕' }, { deckType: 'tshirt' }), A).isConsensus, false);
  });

  test('the suggestion is the deck card nearest the average; a tie goes up', () => {
    // 3 and 8 average 5.5: 5 is nearest.
    assert.equal(roundView(room({ [A]: '3', [B]: '8' }), A).suggested, '5');
    // 5 and 8 average 6.5: as far from 5 as from 8, so 8.
    assert.equal(roundView(room({ [A]: '5', [B]: '8' }), A).suggested, '8');
    // 1, 2 and 100 average 34.3: 40 on the Scrum deck, 34 on Fibonacci (whose own cards are played).
    assert.equal(roundView(room({ [A]: '1', [B]: '2', [C]: '100' }), A).suggested, '40');
    assert.equal(roundView(room({ [A]: '1', [B]: '13', [C]: '55' }, { deckType: 'fibonacci' }), A).suggested, '21');
  });

  test('the suggestion for sizes is the nearest size; for other custom decks the most played real card', () => {
    assert.equal(roundView(room({ [A]: 'S', [B]: 'XL' }, { deckType: 'tshirt' }), A).suggested, 'L');
    const custom = { deckType: 'custom' as const, customCards: ['Tiny', 'Big', 'Huge', '?'] };
    assert.equal(roundView(room({ [A]: '?', [B]: '?', [C]: 'Big', [D]: 'Huge' }, custom), A).suggested, 'Big');
    assert.equal(roundView(room({ [A]: '?', [B]: '?' }, custom), A).suggested, null);
  });

  test('what the team may settle on: the cards played, in deck order, plus the suggestion', () => {
    const view = roundView(room({ [A]: '13', [B]: '3', [C]: '?' }), A);
    assert.equal(view.suggested, '8');
    assert.deepEqual(view.finalOptions, ['3', '8', '13']);
    assert.equal(view.deckFinals.includes('?'), false);
    assert.equal(view.deckFinals.includes('☕'), false);
  });

  test('the lowest and highest say why: three numeric votes or more, at least two cards apart', () => {
    assert.deepEqual(roundView(room({ [A]: '3', [B]: '5', [C]: '13' }), A).outliers, { low: '3', high: '13' });
    assert.equal(roundView(room({ [A]: '5', [B]: '5', [C]: '8' }), A).outliers, null);
    assert.equal(roundView(room({ [A]: '3', [B]: '13' }), A).outliers, null);
    assert.deepEqual(roundView(room({ [A]: '3', [B]: '?', [C]: '8', [D]: '5' }), A).outliers, { low: '3', high: '8' });
  });

  test('an anonymous room: the cards count, nobody is singled out', () => {
    const view = roundView(room({ [A]: '3', [B]: '✓', [C]: '✓' }, { anonymousVotes: ['13', '3', '5'] }), A);
    assert.equal(view.anonymous, true);
    assert.equal(view.stats?.type, 'numeric');
    assert.equal(view.suggested, '8');
    assert.equal(view.outliers, null);
    assert.deepEqual(Object.values(view.voteRecord), ['13', '3', '5']);
  });

  test('who may run the round: anyone, unless the host keeps it; and anyone again while the host is away', () => {
    const hostRuns = { autoReveal: false, anonymous: false, hostRuns: true, closed: false, reactions: true, issueUrl: '', cardBack: 'classic' as const };
    assert.equal(roundView(room({}), B).canRun, true);
    assert.equal(roundView(room({}, { settings: hostRuns }), B).canRun, false);
    assert.equal(roundView(room({}, { settings: hostRuns }), A).canRun, true);
    const away = room({}, { settings: hostRuns });
    away.participants[A].away = true;
    assert.equal(roundView(away, B).canRun, true);
  });

  test('two people whose names read alike are pointed out', () => {
    const twins = room({});
    twins.participants[B].name = 'ayla';
    assert.deepEqual([...roundView(twins, A).lookalikes].sort(), [A, B]);
    assert.equal(roundView(room({}), A).lookalikes.size, 0);
  });
});

describe('sessionStats', () => {
  test('nothing before the first recorded round', () => {
    assert.equal(sessionStats([]), null);
  });

  test('rounds, the average card, how often the team agreed, the points agreed on', () => {
    const stats = sessionStats([
      round(['5', '5', '5'], { final: '5' }),
      round(['3', '8', '?'], { final: '5' }),
      round(['13'], { final: '13' }),
      round(['?', '?']),
      round(['M', 'M'], { deckType: 'tshirt', final: 'M' }),
    ]);
    assert.equal(stats?.totalRounds, 5);
    // 5, 5, 5, 3, 8, 13: 39 / 6.
    assert.equal(stats?.avgEst, '6.5');
    // The three fives and the two Ms; one vote alone and two ?s are no consensus.
    assert.equal(stats?.consensusRate, 40);
    assert.equal(stats?.estimated, 4);
    assert.equal(stats?.agreedTotal, '23');
    assert.deepEqual(stats?.avgs, [5, 5.5, 13]);
    assert.equal(stats?.maxAvg, 13);
    assert.deepEqual(stats?.topVoter, { id: A, name: 'Ayla', tagged: false });
  });

  test('the chart shows the last eight numeric rounds', () => {
    const stats = sessionStats(Array.from({ length: 12 }, (_, i) => round([String(i)], { item: `Story ${i}` })));
    assert.equal(stats?.numericRounds.length, 8);
    assert.equal(stats?.numericRounds[0].item, 'Story 4');
  });

  test('anonymous rounds have no voters to count; sizes alone give no average', () => {
    const anonymous: RoundHistory = { item: 'x', deckType: 'scrum', ts: 0, votes: { v1: { name: '', card: '5' }, v2: { name: '', card: '8' } } };
    assert.equal(sessionStats([anonymous])?.topVoter, null);
    const sizes = sessionStats([round(['S', 'M'], { deckType: 'tshirt' })]);
    assert.equal(sizes?.avgEst, null);
    assert.equal(sizes?.agreedTotal, null);
    assert.equal(sizes?.maxAvg, 0);
  });
});
