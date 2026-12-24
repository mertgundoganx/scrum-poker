import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import { cookieJar } from './doubles/next';

const SECRET = 'unit-test-room-secret-0123456789abcdef';
process.env.ROOM_TOKEN_SECRET = SECRET;
// After the secret is set: the module reads it once, when loaded.
const { getRoomUserId, issueRoomToken } = await import('@/lib/roomToken');

const ROOM = 'ABCDEFGH';
const USER = '3f0c1c1e-6d1b-4f0e-9a51-0d6f3f6f2a11';
const cookieName = (room: string) => `scrum_rt_${room}`;

/** A token signed like the module does, for any payload. */
function forge(payload: string, secret = SECRET): string {
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${Buffer.from(payload).toString('base64url')}.${sig}`;
}

beforeEach(() => {
  cookieJar.clear();
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
});
afterEach(() => {
  mock.timers.reset();
});

describe('the room cookie', () => {
  test('is HttpOnly, SameSite=Lax, two hours long and sent only to that room\'s API', async () => {
    await issueRoomToken(ROOM, USER);
    const cookie = cookieJar.get(cookieName(ROOM));
    assert.deepEqual(cookie?.options, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 7200, path: `/api/rooms/${ROOM}` });
    assert.equal(await getRoomUserId(ROOM), USER);
  });

  test('names nobody without a cookie, or in another room', async () => {
    assert.equal(await getRoomUserId(ROOM), null);
    await issueRoomToken(ROOM, USER);
    // The same token presented as another room's cookie.
    cookieJar.set(cookieName('ZZZZZZZZ'), { value: cookieJar.get(cookieName(ROOM))!.value });
    assert.equal(await getRoomUserId('ZZZZZZZZ'), null);
  });

  test('expires after two hours', async () => {
    await issueRoomToken(ROOM, USER);
    mock.timers.tick(2 * 60 * 60_000 - 1_000);
    cookieJar.get(cookieName(ROOM))!.options = undefined;
    assert.equal(await getRoomUserId(ROOM), USER);
    // That read renewed it; put the first one back to see it lapse.
    cookieJar.clear();
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
    await issueRoomToken(ROOM, USER);
    mock.timers.tick(2 * 60 * 60_000 + 1);
    assert.equal(await getRoomUserId(ROOM), null);
  });

  test('is renewed with use, but only once it is half an hour old', async () => {
    await issueRoomToken(ROOM, USER);
    const first = cookieJar.get(cookieName(ROOM))!.value;
    mock.timers.tick(29 * 60_000);
    assert.equal(await getRoomUserId(ROOM), USER);
    assert.equal(cookieJar.get(cookieName(ROOM))!.value, first);
    mock.timers.tick(2 * 60_000);
    assert.equal(await getRoomUserId(ROOM), USER);
    const renewed = cookieJar.get(cookieName(ROOM))!.value;
    assert.notEqual(renewed, first);
    // The renewed one lasts two hours from now.
    mock.timers.tick(2 * 60 * 60_000 - 60_000);
    assert.equal(await getRoomUserId(ROOM), USER);
  });

  test('a changed payload, a changed signature or another secret is refused', async () => {
    await issueRoomToken(ROOM, USER);
    const [payload, sig] = cookieJar.get(cookieName(ROOM))!.value.split('.');
    const other = Buffer.from(`00000000-0000-4000-8000-000000000000:${ROOM}:${Date.now() + 60_000}`).toString('base64url');
    const flipped = (sig[0] === 'A' ? 'B' : 'A') + sig.slice(1);
    for (const value of [
      `${other}.${sig}`,
      `${payload}.${flipped}`,
      `${payload}.${sig.slice(0, -2)}`,
      `${payload}.`,
      payload,
      `.${sig}`,
      '',
      '.',
      'not a token',
      forge(`${USER}:${ROOM}:${Date.now() + 60_000}`, 'another-secret-0123456789abcdef0123'),
    ]) {
      cookieJar.set(cookieName(ROOM), { value });
      assert.equal(await getRoomUserId(ROOM), null, value);
    }
  });

  test('a rightly signed token must still be whole: three parts, this room, a time ahead', async () => {
    const ahead = Date.now() + 60_000;
    for (const payload of [
      `${USER}:${ROOM}`,
      `${USER}:${ROOM}:${ahead}:extra`,
      `${USER}:OTHERRMS:${ahead}`,
      `${USER}:${ROOM}:${Date.now() - 1}`,
      `${USER}:${ROOM}:soon`,
      `${USER}:${ROOM}:Infinity`,
    ]) {
      cookieJar.set(cookieName(ROOM), { value: forge(payload) });
      assert.equal(await getRoomUserId(ROOM), null, payload);
    }
    cookieJar.set(cookieName(ROOM), { value: forge(`${USER}:${ROOM}:${ahead}`) });
    assert.equal(await getRoomUserId(ROOM), USER);
  });
});
