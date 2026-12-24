import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, test } from 'node:test';
import { initialOf, lookalikeIds, nameTagOf, taggedName } from '@/lib/room/names';

describe('initialOf', () => {
  test('the first letter, upper-cased the way the language does it', () => {
    assert.equal(initialOf('ayla', 'en'), 'A');
    assert.equal(initialOf('  ipek', 'tr'), 'İ');
    assert.equal(initialOf('ipek', 'en'), 'I');
    assert.equal(initialOf('ßeta', 'de'), 'SS');
    assert.equal(initialOf('王伟', 'zh'), '王');
  });

  test('never half an emoji, and nothing for no name', () => {
    assert.equal(initialOf('\u{1F600}mile', 'en'), '\u{1F600}');
    assert.equal(initialOf('', 'en'), '');
    assert.equal(initialOf('   ', 'en'), '');
  });
});

describe('nameTagOf', () => {
  test('three characters that can not be mistaken for one another, the same every time', () => {
    for (let i = 0; i < 200; i++) {
      const id = randomUUID();
      const tag = nameTagOf(id);
      assert.match(tag, /^[ACDEFHJKMNPRTUVWXY3479]{3}$/);
      assert.equal(nameTagOf(id), tag);
    }
  });

  test('different people mostly get different tags', () => {
    const tags = new Set(Array.from({ length: 50 }, () => nameTagOf(randomUUID())));
    assert.ok(tags.size >= 45);
  });
});

describe('lookalikeIds', () => {
  test('the ids whose names read like someone else\'s', () => {
    const ids = lookalikeIds([['1', 'Aleyna'], ['2', 'aleyna'], ['3', 'Baran'], ['4', 'Al\u00E9yna'], ['5', 'Cem']]);
    assert.deepEqual([...ids].sort(), ['1', '2', '4']);
  });

  test('one person listed twice under one id is not a look-alike of themselves', () => {
    assert.equal(lookalikeIds([['1', 'Aleyna'], ['1', 'Aleyna']]).size, 0);
  });

  test('names with nothing to read are not compared', () => {
    assert.equal(lookalikeIds([['1', ''], ['2', ''], ['3', ' ']]).size, 0);
  });
});

describe('taggedName', () => {
  test('the tag only where the name alone could be two people', () => {
    const id = randomUUID();
    assert.equal(taggedName('Aleyna', id, new Set()), 'Aleyna');
    assert.equal(taggedName('Aleyna', id, new Set([id])), `Aleyna (${nameTagOf(id)})`);
  });
});
