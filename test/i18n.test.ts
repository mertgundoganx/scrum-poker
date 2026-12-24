import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { fill, plural } from '@/lib/i18n';

describe('fill', () => {
  test('fills the placeholders it has a value for and leaves the rest', () => {
    assert.equal(fill('Round {n} of {total}', { n: 4, total: 9 }), 'Round 4 of 9');
    assert.equal(fill('Hello {name}, {other}', { name: 'Ayla' }), 'Hello Ayla, {other}');
    assert.equal(fill('{n}{n}', { n: 0 }), '00');
  });

  test('a value is text, never a pattern', () => {
    assert.equal(fill('{a}', { a: '{b}', b: 'x' }), '{b}');
    assert.equal(fill('{a}', { a: '$&' }), '$&');
  });
});

describe('plural', () => {
  const votes = { one: '{count} vote', other: '{count} votes' };

  test('English: one and other', () => {
    assert.equal(plural(votes, 1, 'en'), '1 vote');
    assert.equal(plural(votes, 0, 'en'), '0 votes');
    assert.equal(plural(votes, 12, 'en'), '12 votes');
  });

  test('a language without the category falls back to other', () => {
    assert.equal(plural({ other: '{count} oy' }, 1, 'tr'), '1 oy');
    assert.equal(plural({ other: '{count} 票' }, 3, 'zh'), '3 票');
  });

  test('Arabic picks among its six forms', () => {
    const forms = { zero: 'z', one: 'o', two: 't', few: 'f', many: 'm', other: 'x' };
    assert.deepEqual([0, 1, 2, 5, 11, 100].map(n => plural(forms, n, 'ar')), ['z', 'o', 't', 'f', 'm', 'x']);
  });

  test('other values are filled too, and count can be overridden', () => {
    assert.equal(plural({ other: '{name}: {count}' }, 3, 'en', { name: 'Ayla' }), 'Ayla: 3');
    assert.equal(plural({ other: '{count}' }, 3, 'en', { count: 'three' }), 'three');
  });
});
