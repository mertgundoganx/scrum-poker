/**
 * What a session's rounds say beyond their totals: the stories that took the
 * most discussion, how long a story takes, earlier stories per estimate to
 * compare a new one with, and how a second vote differs from the first. Pure
 * functions over the room as the page has it; no server imports.
 */

import { DECK_CARDS, cardValue, type DeckType } from '@/lib/deck';
import { SPECIAL_CARDS, TSHIRT_ORDER } from '@/lib/room/stats';
import type { RoundHistory } from '@/lib/store';

/** Where a card stands among estimates: its place in the deck, else its number, else nothing. */
function cardRank(card: string, cards: readonly string[]): number {
  if (SPECIAL_CARDS.has(card)) return NaN;
  const at = cards.filter(c => !SPECIAL_CARDS.has(c)).indexOf(card);
  if (at >= 0) return at;
  return card in TSHIRT_ORDER ? TSHIRT_ORDER[card] : cardValue(card);
}

/** The lowest and the highest estimate among `played`, and how far apart they are (in cards of the deck). */
function spreadOf(played: string[], cards: readonly string[]): { low: string; high: string; steps: number } | null {
  const ranked = played.map(card => ({ card, rank: cardRank(card, cards) })).filter(c => !isNaN(c.rank));
  if (ranked.length === 0) return null;
  const low = ranked.reduce((a, b) => (b.rank < a.rank ? b : a));
  const high = ranked.reduce((a, b) => (b.rank > a.rank ? b : a));
  // In a deck the steps are whole cards; without one (a custom deck's old rounds) different numbers are one step.
  const steps = cards.length > 0 ? high.rank - low.rank : high.rank === low.rank ? 0 : 1;
  return { low: low.card, high: high.card, steps };
}

/** The cards a finished round was played with, as far as its deck says (a custom deck's cards aren't recorded). */
function deckOf(deckType: DeckType): readonly string[] {
  return deckType === 'custom' ? [] : DECK_CARDS[deckType];
}

export interface DebatedStory {
  /** The round's place in the history, from 0. */
  index: number;
  item: string;
  low: string;
  high: string;
  /** Times it was voted on again. */
  revotes: number;
}

/**
 * The rounds the team was furthest apart on: voted on again, or two cards and
 * more between the lowest and the highest estimate. Most debated first, `max` at most.
 */
export function debatedStories(history: RoundHistory[], max = 3): DebatedStory[] {
  return history
    .map((round, index) => {
      const spread = spreadOf(Object.values(round.votes).map(v => v.card), deckOf(round.deckType));
      const revotes = round.revotes ?? 0;
      const steps = spread?.steps ?? 0;
      return { index, item: round.item, low: spread?.low ?? '', high: spread?.high ?? '', revotes, steps };
    })
    .filter(r => r.low !== '' && (r.revotes > 0 || r.steps >= 2))
    // Later rounds first among equals: they are fresher in everyone's mind.
    .sort((a, b) => b.revotes - a.revotes || b.steps - a.steps || b.index - a.index)
    .slice(0, max)
    .map(({ index, item, low, high, revotes }) => ({ index, item, low, high, revotes }));
}

/** How long a story was on the table, over the rounds that recorded it: the median (one long debate doesn't move it) and the total. */
export function storyTimes(history: RoundHistory[]): { medianMs: number; totalMs: number; rounds: number } | null {
  const times = history.flatMap(r => (r.ms && r.ms > 0 ? [r.ms] : [])).sort((a, b) => a - b);
  if (times.length === 0) return null;
  const mid = Math.floor(times.length / 2);
  return {
    medianMs: times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2,
    totalMs: times.reduce((a, b) => a + b, 0),
    rounds: times.length,
  };
}

/** A duration for people: "45 s", "3 min", "1 h 20 min" (the units are the same in every language the site has). */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return minutes % 60 === 0 ? `${minutes / 60} h` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** The estimate a finished round stands for: the one the team settled on, else the card everyone played. */
function roundEstimate(round: RoundHistory): string | null {
  if (round.final) return round.final;
  const cards = Object.values(round.votes).map(v => v.card);
  return cards.length > 1 && !SPECIAL_CARDS.has(cards[0]) && cards.every(c => c === cards[0]) ? cards[0] : null;
}

/**
 * Earlier stories by the estimate they got, to compare a new story with
 * ("is this bigger than what we called a 5?"): per card of the deck the
 * latest `perCard` different stories, newest first. Rounds without a story,
 * or without an agreed estimate, say nothing.
 */
export function referenceStories(history: RoundHistory[], cards: readonly string[], perCard = 3): Map<string, string[]> {
  const byCard = new Map<string, string[]>();
  for (let i = history.length - 1; i >= 0; i--) {
    const round = history[i];
    const estimate = roundEstimate(round);
    if (!round.item || estimate === null || !cards.includes(estimate)) continue;
    const stories = byCard.get(estimate) ?? [];
    if (stories.length < perCard && !stories.includes(round.item)) stories.push(round.item);
    byCard.set(estimate, stories);
  }
  return byCard;
}

export interface RoundComparison {
  /** The lowest and highest estimate of each vote, and the cards between them (0: everyone on one card). */
  before: { low: string; high: string; steps: number };
  after: { low: string; high: string; steps: number };
  /** Whether the team moved together, apart, or neither. */
  trend: 'closer' | 'wider' | 'same';
  /** How many people played another card than before; null when the cards carry no ids (an anonymous room). */
  changed: number | null;
}

/**
 * A second vote against the first: did the discussion bring the team
 * together? `previous` is what the room kept of the vote before (by id, or by
 * placeholder in an anonymous room); null when either vote had no estimate.
 */
export function compareRounds(previous: Record<string, string>, current: Record<string, string>, cards: readonly string[], anonymous: boolean): RoundComparison | null {
  const before = spreadOf(Object.values(previous), cards);
  const after = spreadOf(Object.values(current), cards);
  if (!before || !after) return null;
  const changed = anonymous
    ? null
    : Object.entries(current).filter(([id, card]) => Object.hasOwn(previous, id) && previous[id] !== card).length;
  return { before, after, trend: after.steps < before.steps ? 'closer' : after.steps > before.steps ? 'wider' : 'same', changed };
}
