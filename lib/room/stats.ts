/**
 * What a round's votes add up to: the statistics after a reveal, consensus,
 * the suggested estimate, and the session's totals. Pure functions over the
 * room as the page has it; no server imports.
 */

import { cardValue, getCards, type DeckType } from '@/lib/deck';
import { lookalikeIds } from '@/lib/room/names';
import type { Participant, Room, RoundHistory } from '@/lib/store';

export const SPECIAL_CARDS = new Set(['?', '☕']);

/** T-shirt sizes in order, for averaging and sorting them. */
export const TSHIRT_ORDER: Record<string, number> = { Z: 0, T: 1, XXS: 2, XS: 3, S: 4, M: 5, L: 6, XL: 7, XXL: 8, XXXL: 9 };
const TSHIRT_LABEL: Record<number, string> = Object.entries(TSHIRT_ORDER).reduce((m, [k, v]) => { m[v] = k; return m; }, {} as Record<number, string>);

function tshirtAvgLabel(avg: number): string {
  // The nearest size; halfway between two it is the larger, as with numbers (see roundView).
  const sizes = Object.entries(TSHIRT_ORDER).sort((a, b) => a[1] - b[1]);
  let closest = sizes[0];
  for (const s of sizes) {
    if (Math.abs(s[1] - avg) <= Math.abs(closest[1] - avg)) closest = s;
  }
  return closest[0];
}

export function median(nums: number[]): number | null {
  if (!nums.length) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** A number for people: whole numbers as they are, others with one decimal. */
export function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** The numeric cards of a round (½ counts as 0.5; ?, ☕ and sizes don't count). */
export function numericVotes(r: RoundHistory): number[] {
  return Object.values(r.votes).map(v => cardValue(v.card)).filter(n => !isNaN(n));
}

// Frequency entries sorted by count desc, with ? and ☕ pushed to the end on ties.
export function freqEntries(vals: string[]): [string, number][] {
  const freq: Record<string, number> = {};
  vals.forEach(v => { freq[v] = (freq[v] ?? 0) + 1; });
  return Object.entries(freq).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    const aSpecial = SPECIAL_CARDS.has(a[0]) ? 1 : 0;
    const bSpecial = SPECIAL_CARDS.has(b[0]) ? 1 : 0;
    return aSpecial - bSpecial;
  });
}

export function calcStats(votes: Record<string, string>, deckType: DeckType) {
  const vals = Object.values(votes);
  if (!vals.length) return null;
  // T-shirt deck: ordinal average / min / max (as size labels) + frequency
  if (deckType === 'tshirt') {
    const mapped = vals.filter(v => v in TSHIRT_ORDER).map(v => TSHIRT_ORDER[v]);
    const tshirtAvg = mapped.length > 0 ? mapped.reduce((a, b) => a + b, 0) / mapped.length : null;
    return {
      type: 'freq' as const,
      top: freqEntries(vals),
      tshirtAvg: tshirtAvg !== null ? tshirtAvgLabel(tshirtAvg) : null,
      tshirtMin: mapped.length > 0 ? TSHIRT_LABEL[Math.min(...mapped)] : null,
      tshirtMax: mapped.length > 0 ? TSHIRT_LABEL[Math.max(...mapped)] : null,
    };
  }
  // Numeric decks (fibonacci, powers, and numeric custom decks):
  // treat as numeric when every non-special vote is a number.
  const nonSpecial = vals.filter(v => !SPECIAL_CARDS.has(v));
  const nums = nonSpecial.map(cardValue).filter(n => !isNaN(n));
  if (nonSpecial.length > 0 && nums.length === nonSpecial.length) {
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    const allNumeric = nonSpecial.length === vals.length; // no ? / ☕ present
    return { type: 'numeric' as const, avg: avg.toFixed(1), min: Math.min(...nums), max: Math.max(...nums), median: median(nums) ?? 0, allNumeric };
  }
  // Non-numeric custom deck (or all special votes): frequency only
  return { type: 'freq' as const, top: freqEntries(vals), tshirtAvg: null, tshirtMin: null, tshirtMax: null };
}

export type RoundStats = NonNullable<ReturnType<typeof calcStats>>;

/**
 * A finished round's result: the average (nearest size for T-shirts), or the
 * most common real card for non-numeric decks.
 */
export function roundResult(r: RoundHistory): string {
  const votes = Object.values(r.votes).map(v => v.card);
  const mode = freqEntries(votes).find(([v]) => !SPECIAL_CARDS.has(v))?.[0] ?? votes[0] ?? '';
  if (r.deckType === 'tshirt') {
    const sizes = votes.filter(c => c in TSHIRT_ORDER);
    return sizes.length > 0 ? tshirtAvgLabel(sizes.reduce((s, c) => s + TSHIRT_ORDER[c], 0) / sizes.length) : mode;
  }
  const nums = votes.map(cardValue).filter(n => !isNaN(n));
  return nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1) : mode;
}

/** The session so far, for the dashboard; null before the first recorded round. */
export function sessionStats(h: RoundHistory[]) {
  if (h.length === 0) return null;
  const totalRounds = h.length;

  const allNums: number[] = [];
  h.forEach(r => allNums.push(...numericVotes(r)));
  const avgEst = allNums.length ? (allNums.reduce((a, b) => a + b, 0) / allNums.length).toFixed(1) : null;

  const consensusRounds = h.filter(r => {
    const cards = Object.values(r.votes).map(v => v.card).filter(c => c !== '?' && c !== '☕');
    return cards.length > 1 && new Set(cards).size === 1;
  }).length;
  const consensusRate = totalRounds > 0 ? Math.round((consensusRounds / totalRounds) * 100) : 0;

  // Counted per person, not per name (two Aleynas are two voters); anonymous rounds have no names.
  const voterCount: Record<string, { name: string; count: number }> = {};
  h.forEach(r => Object.entries(r.votes).forEach(([uid, v]) => {
    if (v.name) voterCount[uid] = { name: v.name, count: (voterCount[uid]?.count ?? 0) + 1 };
  }));
  const topEntry = Object.entries(voterCount).sort((a, b) => b[1].count - a[1].count)[0];
  const voterLookalikes = lookalikeIds(Object.entries(voterCount).map(([uid, v]) => [uid, v.name] as const));
  const topVoter = topEntry ? { id: topEntry[0], name: topEntry[1].name, tagged: voterLookalikes.has(topEntry[0]) } : null;

  const numericRounds = h.filter(r => numericVotes(r).length > 0).slice(-8);
  const avgs = numericRounds.map(r => {
    const nums = numericVotes(r);
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  });
  const maxAvg = avgs.length ? Math.max(...avgs) : 0;

  // What the team agreed on: the stories with a final estimate, and their points.
  const finals = h.filter(r => r.final);
  const agreedPoints = finals.map(r => cardValue(r.final ?? '')).filter(n => !isNaN(n));
  const agreedTotal = agreedPoints.length ? formatNum(agreedPoints.reduce((a, b) => a + b, 0)) : null;

  return { totalRounds, avgEst, consensusRate, topVoter, numericRounds, avgs, maxAvg, agreedTotal, estimated: finals.length };
}

/** The round as `userId` sees it: who votes, what the revealed cards add up to, what to settle on. */
export function roundView(room: Room, userId: string) {
  const deckType = (room.deckType ?? 'fibonacci') as DeckType;
  const participants: Participant[] = Object.values(room.participants ?? {});
  const voters = participants.filter(p => !p.spectator);
  const isMeSpectator = Boolean(room.participants[userId]?.spectator);
  const myVote = room.votes[userId];
  const votedCount = Object.keys(room.votes ?? {}).length;
  // The revealed cards: per person, or in anonymous rooms just the cards.
  const anonymous = Boolean(room.anonymousVotes);
  // Votes cast ahead by people who aren't here: a count until the reveal, then their cards among the rest.
  const aheadCount = room.ahead?.count ?? 0;
  const aheadCards = room.revealed ? room.ahead?.cards ?? [] : [];
  const voteRecord: Record<string, string> = room.anonymousVotes
    ? Object.fromEntries(room.anonymousVotes.map((v, i) => [`a${i}`, v]))
    : aheadCards.length > 0
      ? { ...room.votes, ...Object.fromEntries(aheadCards.map((v, i) => [`e${i}`, v])) }
      : room.votes;
  // Every card of the round, on a seat or cast ahead.
  const castCount = votedCount + aheadCount;
  const stats = room.revealed ? calcStats(voteRecord, deckType) : null;
  const cards = getCards(room);
  const allVoted = voters.length > 0 && votedCount === voters.length;
  const isConsensus = !!(stats && castCount > 1 && (
    (stats.type === 'numeric' && stats.min === stats.max && stats.allNumeric) ||
    (stats.type === 'freq' && stats.top.length === 1 && stats.top[0][0] !== '?' && stats.top[0][0] !== '☕')
  ));
  const isCreator = room.creatorId === userId;
  // Suggested estimate — computed for every deck type so all decks are consistent.
  let suggested: string | null = null;
  if (room.revealed && stats) {
    if (stats.type === 'numeric') {
      // Nearest numeric deck card to the average (ties round up).
      const avgNum = Number(stats.avg);
      const numericCards = cards
        .map(c => ({ c, n: cardValue(c) }))
        .filter(({ n }) => !isNaN(n));
      if (numericCards.length && !isNaN(avgNum)) {
        let best = numericCards[0];
        for (const cand of numericCards) {
          const d = Math.abs(cand.n - avgNum);
          const bd = Math.abs(best.n - avgNum);
          if (d < bd || (d === bd && cand.n > best.n)) best = cand;
        }
        suggested = best.c;
      }
    } else if (deckType === 'tshirt') {
      // Nearest size to the average (same idea, mapped onto the size scale).
      suggested = stats.tshirtAvg;
    } else {
      // Non-numeric custom deck: the most-voted card (mode), ignoring ? / ☕.
      const topReal = stats.top.find(([v]) => !SPECIAL_CARDS.has(v));
      suggested = topReal ? topReal[0] : null;
    }
  }
  // The headline result: the agreed card (as played: ½, not 0.5), else the suggested one.
  const heroValue = !stats ? null : isConsensus
    ? (stats.type === 'numeric' ? (Object.values(voteRecord).find(v => !SPECIAL_CARDS.has(v)) ?? String(stats.min)) : (stats.top[0] ? stats.top[0][0] : null))
    : suggested;
  // Cards the team may settle on: those played (in deck order), plus the suggestion;
  // "More…" opens the rest of the deck.
  const deckFinals = cards.filter(c => !SPECIAL_CARDS.has(c));
  const finalOptions = !stats ? [] : deckFinals.filter(c => Object.values(voteRecord).includes(c) || c === heroValue);
  // Whoever played the lowest and the highest card says why, when they are
  // at least two cards apart and the round had three numeric votes or more.
  let outliers: { low: string; high: string } | null = null;
  if (stats?.type === 'numeric' && !anonymous) {
    const played = Object.values(voteRecord).filter(v => !isNaN(cardValue(v)));
    if (played.length >= 3) {
      const low = played.reduce((a, b) => (cardValue(b) < cardValue(a) ? b : a));
      const high = played.reduce((a, b) => (cardValue(b) > cardValue(a) ? b : a));
      if (cards.indexOf(high) - cards.indexOf(low) >= 2) outliers = { low, high };
    }
  }
  // The host can keep the round to themself; while they're away anyone runs it (as the server does).
  const host = room.participants[room.creatorId];
  const canRun = !room.settings?.hostRuns || isCreator || !host || Boolean(host.away);
  // People whose names read alike: each gets a tag beside the name.
  const lookalikes = lookalikeIds(participants.map(p => [p.id, p.name] as const));
  return { deckType, participants, voters, isMeSpectator, myVote, votedCount, castCount, aheadCount, aheadCards, stats, cards, allVoted, isConsensus, isCreator, suggested, anonymous, voteRecord, heroValue, finalOptions, deckFinals, outliers, canRun, lookalikes };
}

export type RoundView = ReturnType<typeof roundView>;
export type SessionStats = NonNullable<ReturnType<typeof sessionStats>>;
