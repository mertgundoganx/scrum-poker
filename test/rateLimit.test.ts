import assert from 'node:assert/strict';
import { beforeEach, describe, mock, test } from 'node:test';
import { noteRoomMiss, rateLimit, rateLimitAll, rateLimitResponse, roomLookupBlocked } from '@/lib/rateLimit';

// Every test has its own keys; the clock is ours.
let run = 0;
const key = (name: string) => `test:${run}:${name}`;

beforeEach(() => {
  run++;
  mock.timers.reset();
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 + run * 3_600_000 });
});

describe('rateLimit', () => {
  test('allows `max` requests in the window and refuses the next', async () => {
    for (let i = 0; i < 3; i++) assert.equal((await rateLimit(key('a'), 3, 60_000)).allowed, true);
    const over = await rateLimit(key('a'), 3, 60_000);
    assert.equal(over.allowed, false);
    assert.equal(over.remaining, 0);
  });

  test('the window slides: a request is allowed again when the oldest one has aged out', async () => {
    await rateLimit(key('a'), 2, 60_000);
    mock.timers.tick(40_000);
    await rateLimit(key('a'), 2, 60_000);
    const over = await rateLimit(key('a'), 2, 60_000);
    assert.equal(over.allowed, false);
    assert.equal(over.resetMs, 20_000);
    mock.timers.tick(20_001);
    assert.equal((await rateLimit(key('a'), 2, 60_000)).allowed, true);
    assert.equal((await rateLimit(key('a'), 2, 60_000)).allowed, false);
  });

  test('refused requests are not recorded: a flood does not push the window on', async () => {
    await rateLimit(key('a'), 1, 60_000);
    for (let i = 0; i < 50; i++) {
      mock.timers.tick(1_000);
      assert.equal((await rateLimit(key('a'), 1, 60_000)).allowed, false);
    }
    mock.timers.tick(10_001);
    assert.equal((await rateLimit(key('a'), 1, 60_000)).allowed, true);
  });

  test('the wait is never told as under a second', async () => {
    await rateLimit(key('a'), 1, 60_000);
    mock.timers.tick(59_990);
    assert.equal((await rateLimit(key('a'), 1, 60_000)).resetMs, 1_000);
  });

  test('keys are counted apart', async () => {
    assert.equal((await rateLimit(key('a'), 1, 60_000)).allowed, true);
    assert.equal((await rateLimit(key('b'), 1, 60_000)).allowed, true);
    assert.equal((await rateLimit(key('a'), 1, 60_000)).allowed, false);
  });
});

describe('rateLimitAll', () => {
  test('null when every limit allows the request, the first one exceeded otherwise', async () => {
    const limits = [
      { key: key('person'), max: 2, windowMs: 60_000 },
      { key: key('address'), max: 5, windowMs: 60_000 },
    ];
    assert.equal(await rateLimitAll(limits), null);
    assert.equal(await rateLimitAll(limits), null);
    const over = await rateLimitAll(limits);
    assert.equal(over?.allowed, false);
  });

  test('a request refused by one limit still counts against the others that allow it', async () => {
    const tight = { key: key('person'), max: 1, windowMs: 60_000 };
    const wide = { key: key('address'), max: 3, windowMs: 60_000 };
    await rateLimitAll([tight, wide]);
    await rateLimitAll([tight, wide]);
    await rateLimitAll([tight, wide]);
    assert.equal((await rateLimit(wide.key, wide.max, wide.windowMs)).allowed, false);
  });
});

describe('guessing room codes', () => {
  const ip = () => `198.51.${run % 250}.7`;
  const code = (i: number) => `CODE${String(i).padStart(4, '0')}`;

  test('30 different missing codes block every lookup from that address', () => {
    for (let i = 0; i < 29; i++) noteRoomMiss(ip(), code(i));
    assert.equal(roomLookupBlocked(ip()), null);
    noteRoomMiss(ip(), code(29));
    assert.equal(roomLookupBlocked(ip())?.allowed, false);
  });

  test('the same code counts once: asking again about a room that has gone is no guess', () => {
    for (let i = 0; i < 200; i++) noteRoomMiss(ip(), code(1));
    assert.equal(roomLookupBlocked(ip()), null);
  });

  test('the block lifts when the window has moved on', () => {
    for (let i = 0; i < 30; i++) noteRoomMiss(ip(), code(i));
    assert.notEqual(roomLookupBlocked(ip()), null);
    mock.timers.tick(10 * 60_000 + 1);
    assert.equal(roomLookupBlocked(ip()), null);
  });

  test('100 misses across one network block all of it, whichever address asks', () => {
    const net = `203.${run % 250}.113`;
    for (let host = 1; host <= 5; host++) {
      for (let i = 0; i < 20; i++) noteRoomMiss(`${net}.${host}`, code(host * 100 + i));
    }
    assert.equal(roomLookupBlocked(`${net}.200`)?.allowed, false);
    assert.equal(roomLookupBlocked(`203.${(run + 1) % 250}.114.200`), null);
  });

  test('an IPv6 customer\'s many /64s are one network', () => {
    const prefix = `2001:db8:${run.toString(16)}`;
    for (let subnet = 0; subnet < 100; subnet++) noteRoomMiss(`${prefix}:${subnet.toString(16)}::/64`, code(subnet));
    assert.equal(roomLookupBlocked(`${prefix}:ffff::/64`)?.allowed, false);
  });
});

describe('rateLimitResponse', () => {
  test('429 with the wait in whole seconds, rounded up', async () => {
    const res = rateLimitResponse({ allowed: false, remaining: 0, resetMs: 1_500 });
    assert.equal(res.status, 429);
    assert.equal(res.headers.get('Retry-After'), '2');
    assert.deepEqual(await res.json(), { error: 'Too many requests', code: 'rate_limited' });
  });
});
