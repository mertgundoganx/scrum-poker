import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { MAX_STORY } from '@/lib/limits';
import { parseStories } from '@/lib/storyImport';

describe('parseStories', () => {
  test('plain lines are one story each, without blanks and duplicates', () => {
    assert.deepEqual(parseStories('Login page\n\n  Checkout  \r\nLogin page\rSearch'), {
      stories: ['Login page', 'Checkout', 'Search'],
      columns: [],
    });
  });

  test('a Jira export: "Issue key" and "Summary" become "KEY Summary"', () => {
    const csv = 'Issue Type,Issue key,Issue id,Summary,Status\nStory,SHOP-12,10012,Save the shipping address,To Do\nBug,SHOP-13,10013,"Totals, rounded wrong",To Do\n';
    assert.deepEqual(parseStories(csv), {
      stories: ['SHOP-12 Save the shipping address', 'SHOP-13 Totals, rounded wrong'],
      columns: ['Issue key', 'Summary'],
    });
  });

  test('"Issue key" is preferred to "Issue id", whatever the column order', () => {
    const csv = 'Issue id,Summary,Issue key\n10012,Pay by card,SHOP-12\n';
    assert.deepEqual(parseStories(csv).stories, ['SHOP-12 Pay by card']);
  });

  test('a title column alone, a key column alone', () => {
    assert.deepEqual(parseStories('Title,Points\nPay by card,3\nRefunds,5'), { stories: ['Pay by card', 'Refunds'], columns: ['Title'] });
    assert.deepEqual(parseStories('ID;Owner\nA-1;Ayla\nA-2;Baran'), { stories: ['A-1', 'A-2'], columns: ['ID'] });
  });

  test('semicolons (a European spreadsheet) and tabs (pasted cells) separate fields too', () => {
    assert.deepEqual(parseStories('Key;Summary\nA-1;Preise, gerundet\n').stories, ['A-1 Preise, gerundet']);
    assert.deepEqual(parseStories('Key\tSummary\nA-1\tOne, two; three\n').stories, ['A-1 One, two; three']);
  });

  test('quoted fields keep separators, doubled quotes and line breaks (which become a space)', () => {
    const csv = 'Key,Summary\nA-1,"He said ""ship it"", twice"\nA-2,"First line\nsecond line"\n';
    assert.deepEqual(parseStories(csv).stories, ['A-1 He said "ship it", twice', 'A-2 First line second line']);
  });

  test('a quote inside a field is a quote', () => {
    assert.deepEqual(parseStories('Key,Summary\nA-1,The 19" screen\n').stories, ['A-1 The 19" screen']);
  });

  test('a byte order mark and the case of the header do not matter', () => {
    assert.deepEqual(parseStories('\uFEFFKEY,SUMMARY\r\nA-1,Pay\r\n'), { stories: ['A-1 Pay'], columns: ['KEY', 'SUMMARY'] });
  });

  test('separators without a known header: every line is a story, as typed', () => {
    assert.deepEqual(parseStories('Pay by card, then confirm\nRefunds; partial ones too'), {
      stories: ['Pay by card, then confirm', 'Refunds; partial ones too'],
      columns: [],
    });
  });

  test('short rows and empty cells give no empty stories', () => {
    assert.deepEqual(parseStories('Key,Summary\nA-1\n,\n,Only a summary\n').stories, ['A-1', 'Only a summary']);
  });

  test('stories are cleaned and cut like the server does', () => {
    const [story] = parseStories(`Summary,Points\n${'x'.repeat(MAX_STORY + 50)},3\n`).stories;
    assert.equal(story.length, MAX_STORY);
    assert.deepEqual(parseStories('Summary,x\nPay\u202E by\u200B card,1\n').stories, ['Pay by card']);
  });

  test('nothing in, nothing out', () => {
    assert.deepEqual(parseStories(''), { stories: [], columns: [] });
    assert.deepEqual(parseStories('Key,Summary\n'), { stories: [], columns: ['Key', 'Summary'] });
  });

  test('a tracker with its interface in another language names the columns in that language', () => {
    assert.deepEqual(parseStories('Vorgangsschlüssel;Zusammenfassung;Status\nSHOP-1;Adresse speichern;Offen').stories, ['SHOP-1 Adresse speichern']);
    assert.deepEqual(parseStories('问题关键字,摘要,状态\nSHOP-1,保存地址,待办').stories, ['SHOP-1 保存地址']);
    assert.deepEqual(parseStories('Résumé,Clé de ticket\nEnregistrer l’adresse,SHOP-2').stories, ['SHOP-2 Enregistrer l’adresse']);
    assert.deepEqual(parseStories('Chiave,Riepilogo\nSHOP-3,Salvare l’indirizzo').stories, ['SHOP-3 Salvare l’indirizzo']);
    assert.deepEqual(parseStories('Anahtar\tÖzet\nSHOP-4\tAdresi kaydet').stories, ['SHOP-4 Adresi kaydet']);
    assert.deepEqual(parseStories('Titel,Aufwand\nAdresse speichern,3').stories, ['Adresse speichern']);
  });
});
