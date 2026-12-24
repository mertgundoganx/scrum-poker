/**
 * A session's rounds as text to take elsewhere: a table to paste (CSV or
 * Markdown), a CSV file for trackers, and a short summary for a chat. No server imports.
 */

import { cardValue } from '@/lib/deck';
import { formatNum, median, numericVotes, roundResult } from '@/lib/room/stats';
import type { RoundHistory } from '@/lib/store';

const ISSUE_KEY = /\b[A-Z][A-Z0-9]+-\d+\b/;

/** The story split for trackers: its first issue key, and the rest of the text. */
export function splitIssueKey(story: string): { key: string; summary: string } {
  const key = story.match(ISSUE_KEY)?.[0] ?? '';
  if (!key) return { key, summary: story };
  const summary = story.replace(key, '').replace(/\(\s*\)|\[\s*\]/g, '').replace(/^[\s:·–—-]+/, '').replace(/\s{2,}/g, ' ').trim();
  return { key, summary };
}

/**
 * One CSV field: always quoted, and a leading = + - @ (or tab / CR) is
 * defused with an apostrophe, so a story can't run as a spreadsheet formula.
 */
export function csvField(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * A Markdown table cell: backslashes and pipes escaped (backslashes first, so "\|" can't
 * end the cell), line breaks flattened. Brackets, "<" and backticks are escaped too: a
 * story then stays text in the wiki or ticket the table is pasted into, not an image
 * that is fetched, a link under another label, or HTML.
 */
export function mdCell(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/[|[\]<`]/g, '\\$&').replace(/\s*\n\s*/g, ' ');
}

/** Who voted what, for exports ("Ayla: 5; Baran: 8"; just the cards in anonymous rounds). */
export function voteList(r: RoundHistory): string {
  return Object.values(r.votes).map(v => (v.name ? `${v.name}: ${v.card}` : v.card)).join('; ');
}

/** A round's name: its story, or what `label` calls a round without one ("Round 3"). */
type RoundLabel = (round: RoundHistory, index: number) => string;

/**
 * The session's rounds as a table to paste: CSV for spreadsheets, Markdown
 * for tickets and wikis. `head` names the four columns (story, final, result,
 * votes) in the reader's language.
 */
export function resultsTable(history: RoundHistory[], format: 'csv' | 'md', head: [string, string, string, string], label: RoundLabel): string {
  const rows = history.map((r, i) => ({
    story: label(r, i),
    final: r.final ?? '',
    result: roundResult(r),
    votes: voteList(r),
  }));
  return format === 'csv'
    ? [head, ...rows.map(r => [r.story, r.final, r.result, r.votes])].map(row => row.map(csvField).join(',')).join('\n')
    : [`| ${head.map(mdCell).join(' | ')} |`, '| --- | --- | --- | --- |',
      ...rows.map(r => `| ${[r.story, r.final || '—', r.result, r.votes].map(mdCell).join(' | ')} |`)].join('\n');
}

/**
 * The session as a CSV file for trackers. The column names stay English
 * (what Jira's importer maps); Story Points only when the final is a number.
 * With the BOM that tells Excel the file is UTF-8.
 */
export function trackerCsv(history: RoundHistory[], label: RoundLabel): string {
  const rows = history.map((r, i) => {
    const { key, summary } = splitIssueKey(label(r, i));
    const final = r.final ?? '';
    const points = cardValue(final);
    const nums = numericVotes(r);
    const mid = median(nums);
    return [key, summary, final && !isNaN(points) ? String(points) : '', final,
      nums.length ? formatNum(nums.reduce((a, b) => a + b, 0) / nums.length) : '', mid === null ? '' : formatNum(mid), voteList(r)];
  });
  const text = [['Issue key', 'Summary', 'Story Points', 'Final', 'Average', 'Median', 'Votes'], ...rows]
    .map(row => row.map(csvField).join(',')).join('\r\n');
  return `\uFEFF${text}\r\n`;
}

/** The story points agreed on: the sum of the numeric final estimates, or null when there is none. */
export function finalPoints(history: RoundHistory[]): number | null {
  const points = history.flatMap(r => (r.final ? [cardValue(r.final)] : [])).filter(n => !isNaN(n));
  return points.length ? points.reduce((a, b) => a + b, 0) : null;
}

/**
 * The session in a few lines of plain text, for a chat or an e-mail: `head`, then each
 * story with its final estimate (or the round's result where none was settled), then
 * `footer`. Who voted what stays in the room.
 */
export function sessionSummary(history: RoundHistory[], label: RoundLabel, head: string, footer: string): string {
  const rows = history.map((r, i) => `• ${label(r, i)}: ${r.final || roundResult(r) || '—'}`);
  return [head, '', ...rows, '', footer].join('\n');
}
