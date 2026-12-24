import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  DECK_CARDS, DECK_TYPES, cardValue, cleanCustomCards, cleanIssueUrl, cutText, getCards, isDeckType,
  limitCardInput, splitCardInput,
} from '@/lib/deck';
import { MAX_CARD, MAX_CUSTOM_CARDS, MAX_ISSUE_URL } from '@/lib/limits';

describe('decks', () => {
  test('every deck but the custom one has its cards, ending in ? and ☕', () => {
    for (const type of DECK_TYPES) {
      if (type === 'custom') continue;
      assert.deepEqual(DECK_CARDS[type].slice(-2), ['?', '☕'], type);
      assert.equal(new Set(DECK_CARDS[type]).size, DECK_CARDS[type].length, `${type} repeats a card`);
    }
  });

  test('isDeckType takes the five names and nothing else', () => {
    for (const type of DECK_TYPES) assert.equal(isDeckType(type), true);
    for (const value of ['', 'Scrum', 'toString', '__proto__', null, undefined, 5, {}, ['scrum']]) {
      assert.equal(isDeckType(value), false, String(value));
    }
  });

  test('getCards: the custom cards, or Fibonacci when the room has none', () => {
    assert.deepEqual(getCards({ deckType: 'custom', customCards: ['A', 'B'] }), ['A', 'B']);
    assert.equal(getCards({ deckType: 'custom', customCards: null }), DECK_CARDS.fibonacci);
    assert.equal(getCards({ deckType: 'tshirt', customCards: ['A', 'B'] }), DECK_CARDS.tshirt);
  });

  test('cardValue: ½ is a half, sizes and the special cards are not numbers', () => {
    assert.equal(cardValue('½'), 0.5);
    assert.equal(cardValue('13'), 13);
    assert.equal(cardValue('0'), 0);
    for (const card of ['?', '☕', 'XL']) assert.ok(Number.isNaN(cardValue(card)), card);
  });
});

describe('cutText', () => {
  test('one line, single spaces, trimmed', () => {
    assert.equal(cutText('  As a user\tI want\r\n  to pay \n', 100), 'As a user I want to pay');
  });

  test('NFC: a name typed two ways is one string', () => {
    assert.equal(cutText('Zoe\u0308', 10), 'Zo\u00EB');
    assert.equal(cutText('Zoe\u0308', 10), cutText('Zo\u00EB', 10));
  });

  test('invisible and direction-changing characters are removed', () => {
    for (const hidden of ['\u200B', '\u202E', '\u2066', '\uFEFF', '\u00AD', '\u3164', '\u0007', '\u061C', '\u2800']) {
      assert.equal(cutText(`Al${hidden}ice`, 20), 'Alice', `U+${hidden.codePointAt(0)!.toString(16)}`);
    }
  });

  test('nothing visible left is empty', () => {
    for (const blank of ['', '   ', '\u200B\u200B', '\u202E\u2066', '\uFE0F', '\uFE0F\uFE0F', '\u200D', '\uDC00', '\u{E0041}']) {
      assert.equal(cutText(blank, 20), '', JSON.stringify(blank));
    }
  });

  test('joiners that join nothing go; the ones that hold an emoji or Persian together stay', () => {
    assert.equal(cutText('Al\u200Dice', 20), 'Alice');
    assert.equal(cutText('\u200CAlice\u200C', 20), 'Alice');
    const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
    assert.equal(cutText(family, 20), family);
    const persian = '\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0645';
    assert.equal(cutText(persian, 20), persian);
  });

  test('Unicode tags go, except in a flag made of them', () => {
    const scotland = '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}';
    assert.equal(cutText(scotland, 20), scotland);
    assert.equal(cutText(`A\u{E0068}\u{E0069}B`, 20), 'AB');
  });

  test('a run of variation selectors is one; stacked accents stop at six', () => {
    assert.equal(cutText('\u2764\uFE0F\uFE0F\uFE0F', 20), '\u2764\uFE0F');
    const zalgo = cutText(`a${'\u0301'.repeat(40)}`, 100);
    assert.equal(Array.from(zalgo).length <= 7, true);
  });

  test('lone surrogates are dropped, pairs kept', () => {
    assert.equal(cutText('a\uD83Db', 10), 'ab');
    assert.equal(cutText('a\u{1F600}b', 10), 'a\u{1F600}b');
  });

  test('the cut counts code points and never splits a character', () => {
    assert.equal(cutText('abcdef', 3), 'abc');
    assert.equal(cutText('\u{1F600}\u{1F600}\u{1F600}', 2), '\u{1F600}\u{1F600}');
    const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}'; // five code points, one character
    assert.equal(cutText(`ab${family}`, 4), 'ab');
    assert.equal(cutText(`ab${family}`, 7), `ab${family}`);
    assert.equal(cutText('ab e\u0301', 3), 'ab');
  });

  test('a cut that ends on a space is trimmed again', () => {
    assert.equal(cutText('ab cd', 3), 'ab');
  });

  test('a huge input costs no more than a short one, and gives the same start', () => {
    const huge = 'x'.repeat(5_000_000);
    const started = performance.now();
    assert.equal(cutText(huge, 16), 'x'.repeat(16));
    assert.ok(performance.now() - started < 50);
  });
});

describe('custom cards', () => {
  test('splitCardInput takes the comma of any keyboard, and cuts each card', () => {
    assert.deepEqual(splitCardInput('1, 2，3、4،5;6'), ['1', '2', '3', '4', '5', '6']);
    assert.deepEqual(splitCardInput(' , ,S,, '), ['S']);
    assert.deepEqual(splitCardInput('ABCDEFG, XL'), ['ABCD', 'XL']);
  });

  test('limitCardInput cuts a long card as it is typed and leaves the separators alone', () => {
    assert.equal(limitCardInput('1, 22222, 3'), '1, 2222, 3');
    assert.equal(limitCardInput('S, M, '), 'S, M, ');
    assert.equal(limitCardInput(''), '');
  });

  test('cleanCustomCards: cleaned, cut, no blanks, no duplicates, never the hidden-vote mark', () => {
    assert.deepEqual(cleanCustomCards([' 1 ', '1', 'e\u0301', '\u00E9', '', '  ', '✓', 'LONGER', 7, null]), ['1', '\u00E9', 'LONG']);
    assert.equal(Array.from(cleanCustomCards(['ABCDEFG'])[0]).length, MAX_CARD);
  });

  test('cleanCustomCards stops at the most a deck may hold', () => {
    const many = Array.from({ length: MAX_CUSTOM_CARDS + 15 }, (_, i) => String(i));
    assert.deepEqual(cleanCustomCards(many), many.slice(0, MAX_CUSTOM_CARDS));
  });
});

describe('cleanIssueUrl', () => {
  test('an https address with {key} once, after the host', () => {
    for (const url of [
      'https://example.atlassian.net/browse/{key}',
      'https://tracker.example.com/?issue={key}',
      'https://tracker.example.com/#{key}',
    ]) assert.equal(cleanIssueUrl(url), url);
    assert.equal(cleanIssueUrl('  https://example.com/{key}  '), 'https://example.com/{key}');
  });

  test('empty means none', () => {
    assert.equal(cleanIssueUrl(''), '');
    assert.equal(cleanIssueUrl('   '), '');
  });

  test('everything else is refused', () => {
    for (const url of [
      'http://example.com/{key}',
      'javascript:alert(1)//{key}',
      'https://example.com/browse/',
      'https://example.com/{key}/{key}',
      'https://{key}.example.com/',
      'https://{key}',
      'https://example.com{key}',
      'https://user:pass@example.com/{key}',
      'https://user@example.com/{key}',
      'https://example.com/ {key}',
      'https://example.com/\u202E{key}',
      'https://example.com/\u200B{key}',
      `https://example.com/${'a'.repeat(MAX_ISSUE_URL)}/{key}`,
      'data:text/html,{key}',
      '//example.com/{key}',
    ]) assert.equal(cleanIssueUrl(url), null, url);
    for (const value of [null, undefined, 5, {}, ['https://example.com/{key}']]) assert.equal(cleanIssueUrl(value), null);
  });
});
