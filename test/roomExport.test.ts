import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { csvField, finalPoints, mdCell, resultsTable, sessionSummary, splitIssueKey, trackerCsv, voteList } from '@/lib/room/export';
import type { RoundHistory } from '@/lib/store';

const HEAD: [string, string, string, string] = ['Story', 'Final', 'Result', 'Votes'];
const label = (r: RoundHistory, i: number) => r.item || `Round ${i + 1}`;

function round(item: string, cards: Record<string, string>, final?: string): RoundHistory {
  return {
    item, deckType: 'scrum', ts: 0, ...(final ? { final } : {}),
    votes: Object.fromEntries(Object.entries(cards).map(([name, card], i) => [`id-${i}`, { name, card }])),
  };
}

describe('csvField', () => {
  test('always quoted, with quotes doubled', () => {
    assert.equal(csvField('Checkout'), '"Checkout"');
    assert.equal(csvField('The 19" screen, "fast"'), '"The 19"" screen, ""fast"""');
    assert.equal(csvField(''), '""');
    assert.equal(csvField('one\ntwo'), '"one\ntwo"');
  });

  test('a story can not run as a spreadsheet formula', () => {
    for (const start of ['=', '+', '-', '@', '\t', '\r']) {
      assert.equal(csvField(`${start}HYPERLINK("http://evil","x")`), `"'${start}HYPERLINK(""http://evil"",""x"")"`);
    }
    assert.equal(csvField('5 = five'), '"5 = five"');
  });
});

describe('mdCell', () => {
  test('pipes and backslashes can not end the cell; line breaks become a space', () => {
    assert.equal(mdCell('a | b'), 'a \\| b');
    assert.equal(mdCell('a \\| b'), 'a \\\\\\| b');
    assert.equal(mdCell('C:\\temp'), 'C:\\\\temp');
    assert.equal(mdCell('one \n  two'), 'one two');
    // Text stays text where the table is pasted: no image fetched, no link with another label, no HTML.
    assert.equal(mdCell('![x](https://evil.example/p.png)'), '!\\[x\\](https://evil.example/p.png)');
    assert.equal(mdCell('<img src=x> `code`'), '\\<img src=x> \\`code\\`');
  });
});

describe('splitIssueKey', () => {
  test('the first issue key, and the story without it', () => {
    assert.deepEqual(splitIssueKey('SHOP-12 Save the address'), { key: 'SHOP-12', summary: 'Save the address' });
    assert.deepEqual(splitIssueKey('SHOP-12: Save the address'), { key: 'SHOP-12', summary: 'Save the address' });
    assert.deepEqual(splitIssueKey('Save the address (SHOP-12)'), { key: 'SHOP-12', summary: 'Save the address' });
    assert.deepEqual(splitIssueKey('[AB2-7] — Refunds, see AB2-9'), { key: 'AB2-7', summary: 'Refunds, see AB2-9' });
  });

  test('a story without a key is all summary', () => {
    assert.deepEqual(splitIssueKey('Save the address'), { key: '', summary: 'Save the address' });
    assert.deepEqual(splitIssueKey('covid-19 banner'), { key: '', summary: 'covid-19 banner' });
    assert.deepEqual(splitIssueKey('Round 3'), { key: '', summary: 'Round 3' });
  });
});

describe('voteList', () => {
  test('names with cards; just the cards in an anonymous round', () => {
    assert.equal(voteList(round('x', { Ayla: '5', Baran: '8' })), 'Ayla: 5; Baran: 8');
    assert.equal(voteList({ item: 'x', deckType: 'scrum', ts: 0, votes: { v1: { name: '', card: '3' }, v2: { name: '', card: '5' } } }), '3; 5');
    assert.equal(voteList(round('x', {})), '');
  });
});

describe('resultsTable', () => {
  const history = [
    round('SHOP-12 Save | the address', { Ayla: '5', Baran: '8' }, '8'),
    round('', { Ayla: '3', Baran: '3' }),
  ];

  test('CSV for spreadsheets', () => {
    assert.equal(resultsTable(history, 'csv', HEAD, label), [
      '"Story","Final","Result","Votes"',
      '"SHOP-12 Save | the address","8","6.5","Ayla: 5; Baran: 8"',
      '"Round 2","","3.0","Ayla: 3; Baran: 3"',
    ].join('\n'));
  });

  test('Markdown for tickets and wikis, with a dash where no final was picked', () => {
    assert.equal(resultsTable(history, 'md', HEAD, label), [
      '| Story | Final | Result | Votes |',
      '| --- | --- | --- | --- |',
      '| SHOP-12 Save \\| the address | 8 | 6.5 | Ayla: 5; Baran: 8 |',
      '| Round 2 | — | 3.0 | Ayla: 3; Baran: 3 |',
    ].join('\n'));
  });

  test('a name can not break the table or become a formula', () => {
    const evil = [round('=cmd|x', { '=2+2': '5', 'A|B': '8' })];
    assert.equal(resultsTable(evil, 'csv', HEAD, label).split('\n')[1], `"'=cmd|x","","6.5","'=2+2: 5; A|B: 8"`);
    assert.equal(resultsTable(evil, 'md', HEAD, label).split('\n')[2], '| =cmd\\|x | — | 6.5 | =2+2: 5; A\\|B: 8 |');
  });

  test('no rounds: the header alone', () => {
    assert.equal(resultsTable([], 'csv', HEAD, label), '"Story","Final","Result","Votes"');
  });
});

describe('trackerCsv', () => {
  test('columns a tracker maps, CRLF lines and a byte order mark for Excel', () => {
    const csv = trackerCsv([
      round('SHOP-12 Save the address', { Ayla: '5', Baran: '8', Cem: '?' }, '8'),
      round('Pick a size', { Ayla: 'M' }, 'M'),
      round('', { Ayla: '½', Baran: '1' }, '½'),
      round('No final', { Ayla: '3' }),
    ], label);
    assert.equal(csv, '\uFEFF' + [
      '"Issue key","Summary","Story Points","Final","Average","Median","Votes"',
      '"SHOP-12","Save the address","8","8","6.5","6.5","Ayla: 5; Baran: 8; Cem: ?"',
      '"","Pick a size","","M","","","Ayla: M"',
      '"","Round 3","0.5","½","0.8","0.8","Ayla: ½; Baran: 1"',
      '"","No final","","","3","3","Ayla: 3"',
    ].join('\r\n') + '\r\n');
  });
});

describe('the summary to share', () => {
  const history = [
    round('SHOP-1 Save the address', { Ayla: '5', Baran: '8' }, '8'),
    round('', { Ayla: '3', Baran: '3' }),
    round('Sizes', { Ayla: 'M' }, 'M'),
    round('Tiny fix', { Ayla: '½' }, '½'),
  ];

  test('the points agreed on: numeric finals only, none when there is no such final', () => {
    assert.equal(finalPoints(history), 8.5);
    assert.equal(finalPoints([round('a', { Ayla: '5' })]), null);
    assert.equal(finalPoints([]), null);
  });

  test('one line per story with what was settled, the result where nothing was, nobody\'s votes', () => {
    assert.equal(sessionSummary(history, label, 'Sprint 42: 4 stories', 'Estimated with Scrum Poker Online'), [
      'Sprint 42: 4 stories',
      '',
      '• SHOP-1 Save the address: 8',
      '• Round 2: 3.0',
      '• Sizes: M',
      '• Tiny fix: ½',
      '',
      'Estimated with Scrum Poker Online',
    ].join('\n'));
    assert.equal(sessionSummary(history, label, 'h', 'f').includes('Ayla'), false);
  });
});
