import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { forecast, parseVelocities, sprintsNeeded, velocityStats } from '@/lib/tools/velocity';

describe('the velocity calculator', () => {
  test('reads numbers however they are separated, and leaves out what is not one', () => {
    assert.deepEqual(parseVelocities('21, 18, 25'), [21, 18, 25]);
    assert.deepEqual(parseVelocities('21 18\n25;30'), [21, 18, 25, 30]);
    assert.deepEqual(parseVelocities(' 21,, abc, -4, 18.5 '), [21, 18.5]);
    assert.deepEqual(parseVelocities(''), []);
    assert.deepEqual(parseVelocities('1e99, Infinity, 7'), [7]);
  });

  test('a decimal comma counts when spaces separate the sprints', () => {
    assert.deepEqual(parseVelocities('21,5 18 25,5'), [21.5, 18, 25.5]);
    assert.deepEqual(parseVelocities('21,5'), [21, 5]);
  });

  test('keeps the most recent two dozen sprints', () => {
    const many = Array.from({ length: 30 }, (_, i) => i + 1);
    assert.deepEqual(parseVelocities(many.join(' ')), many.slice(6));
  });

  test('average and range', () => {
    assert.equal(velocityStats([]), null);
    assert.deepEqual(velocityStats([20, 30, 25]), { sprints: 3, average: 25, min: 20, max: 30 });
  });

  test('sprints needed are whole sprints, rounded up', () => {
    assert.equal(sprintsNeeded(100, 25), 4);
    assert.equal(sprintsNeeded(101, 25), 5);
    assert.equal(sprintsNeeded(0, 25), 0);
    assert.equal(sprintsNeeded(10, 0), null);
    // 2.1 / 0.3 is 7.000000000000001 in floating point: still seven sprints.
    assert.equal(sprintsNeeded(2.1, 0.3), 7);
  });

  test('the forecast: at the average, the best and the slowest sprint', () => {
    const stats = velocityStats([20, 30, 25])!;
    assert.deepEqual(forecast(stats, 120), { likely: 5, best: 4, worst: 6 });
    assert.deepEqual(forecast(velocityStats([0, 10])!, 20), { likely: 4, best: 2, worst: null });
  });
});
