import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_FOCUS, MAX_DAYS, MAX_PEOPLE, capacity, parseAmount, suggestedPoints } from '@/lib/tools/capacity';

describe('the capacity calculator', () => {
  test('reads a number, with a decimal point or comma, and nothing else', () => {
    assert.equal(parseAmount('6'), 6);
    assert.equal(parseAmount(' 4.5 '), 4.5);
    assert.equal(parseAmount('4,5'), 4.5);
    assert.equal(parseAmount('0'), 0);
    assert.equal(parseAmount(''), null);
    assert.equal(parseAmount('   '), null);
    assert.equal(parseAmount('abc'), null);
    assert.equal(parseAmount('-3'), null);
    assert.equal(parseAmount('Infinity'), null);
    assert.equal(parseAmount('1,2,3'), null);
  });

  test('available person-days are people times days, less the days off', () => {
    assert.deepEqual(capacity({ people: 6, days: 10, daysOff: 0, focus: 100 }), { available: 60, focused: 60, focus: 100 });
    assert.deepEqual(capacity({ people: 6, days: 10, daysOff: 8, focus: DEFAULT_FOCUS }), { available: 52, focused: 36.4, focus: 70 });
    // Someone at half time is half a person.
    assert.deepEqual(capacity({ people: 4.5, days: 10, daysOff: 0, focus: 80 }), { available: 45, focused: 36, focus: 80 });
  });

  test('more days off than the sprint has leaves nothing, not less than nothing', () => {
    assert.deepEqual(capacity({ people: 2, days: 5, daysOff: 25, focus: 70 }), { available: 0, focused: 0, focus: 70 });
  });

  test('no result without a team or without a sprint', () => {
    assert.equal(capacity({ people: 0, days: 10, daysOff: 0, focus: 70 }), null);
    assert.equal(capacity({ people: 5, days: 0, daysOff: 0, focus: 70 }), null);
    assert.equal(capacity({ people: Number.NaN, days: 10, daysOff: 0, focus: 70 }), null);
    assert.equal(capacity({ people: 5, days: 10, daysOff: Number.POSITIVE_INFINITY, focus: 70 }), null);
  });

  test('values out of range are brought into it', () => {
    assert.deepEqual(capacity({ people: 5, days: 10, daysOff: 0, focus: 250 }), { available: 50, focused: 50, focus: 100 });
    assert.deepEqual(capacity({ people: 5, days: 10, daysOff: -4, focus: -10 }), { available: 50, focused: 0, focus: 0 });
    assert.equal(capacity({ people: 1e9, days: 1e9, daysOff: 0, focus: 100 })?.available, MAX_PEOPLE * MAX_DAYS);
  });

  test('no floating-point dust in the result', () => {
    assert.equal(capacity({ people: 3, days: 0.1, daysOff: 0, focus: 100 })?.available, 0.3);
    assert.equal(capacity({ people: 7, days: 10, daysOff: 0, focus: 70 })?.focused, 49);
  });

  test('the points to plan for scale a past velocity to this sprint', () => {
    assert.equal(suggestedPoints(30, 60, 60), 30);
    assert.equal(suggestedPoints(30, 60, 52), 26);
    assert.equal(suggestedPoints(30, 60, 0), 0);
    assert.equal(suggestedPoints(21, 50, 45), 18.9);
    // A sprint with more people than usual suggests more, in the same proportion.
    assert.equal(suggestedPoints(30, 60, 70), 35);
  });

  test('no suggestion without a velocity or without the capacity it came from', () => {
    assert.equal(suggestedPoints(0, 60, 52), null);
    assert.equal(suggestedPoints(30, 0, 52), null);
    assert.equal(suggestedPoints(Number.NaN, 60, 52), null);
    assert.equal(suggestedPoints(30, 60, -1), null);
  });
});
