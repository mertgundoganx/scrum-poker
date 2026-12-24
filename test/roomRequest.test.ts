import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, test } from 'node:test';
import { MAX_BODY_BYTES } from '@/lib/limits';
import { cookieJar, requestHeaders } from './doubles/next';

process.env.ROOM_TOKEN_SECRET = 'unit-test-room-secret-0123456789abcdef';
// After the secret is set: lib/roomToken reads it once, when loaded.
const { isIndex, jsonBody, lookupBlocked, lookupMissed, optional, refused, roomActor, roomCode, roomRoute, textField } = await import('@/lib/roomRequest');
const { issueRoomToken } = await import('@/lib/roomToken');
const { createRoom, joinRoom, kickUser } = await import('@/lib/store');

function post(body: BodyInit | null, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/rooms', { method: 'POST', headers, body, duplex: 'half' } as RequestInit);
}

/** A body sent in pieces, without a Content-Length. */
function chunked(bytes: Uint8Array, size: number): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (let at = 0; at < bytes.length; at += size) controller.enqueue(bytes.slice(at, at + size));
      controller.close();
    },
  });
}

async function errorOf(result: Record<string, unknown> | Response): Promise<{ status: number; code: string }> {
  assert.ok(result instanceof Response, 'expected an error answer');
  return { status: result.status, code: (await result.json()).code };
}

describe('jsonBody', () => {
  test('a JSON object comes back without a prototype', async () => {
    const body = await jsonBody(post('{"name":"Sprint","constructor":"x","__proto__":{"admin":true}}'));
    assert.ok(!(body instanceof Response));
    assert.equal(Object.getPrototypeOf(body), null);
    assert.equal(body.name, 'Sprint');
    assert.equal(body.constructor, 'x');
    assert.equal((body as { admin?: boolean }).admin, undefined);
    assert.equal(({} as { admin?: boolean }).admin, undefined);
  });

  test('anything that is not a JSON object is invalid', async () => {
    for (const text of ['', '{', '[]', '[{}]', 'null', '"text"', '5', 'true', '{"a":1}{"b":2}']) {
      assert.deepEqual(await errorOf(await jsonBody(post(text))), { status: 400, code: 'invalid' }, text);
    }
    assert.deepEqual(await errorOf(await jsonBody(new Request('http://localhost/', { method: 'POST' }))), { status: 400, code: 'invalid' });
  });

  test('bytes that are not UTF-8 are invalid, not guessed at', async () => {
    const bytes = new Uint8Array([0x7b, 0x22, 0x61, 0x22, 0x3a, 0x22, 0xff, 0xfe, 0x22, 0x7d]);
    assert.deepEqual(await errorOf(await jsonBody(post(bytes))), { status: 400, code: 'invalid' });
  });

  test('a body that reaches the limit is too large, whatever its chunks', async () => {
    const under = new TextEncoder().encode(JSON.stringify({ text: 'x'.repeat(MAX_BODY_BYTES - 12) }));
    assert.equal(under.length, MAX_BODY_BYTES - 1);
    assert.ok(!((await jsonBody(post(chunked(under, 10_000)))) instanceof Response));

    const at = new TextEncoder().encode(JSON.stringify({ text: 'x'.repeat(MAX_BODY_BYTES - 11) }));
    assert.equal(at.length, MAX_BODY_BYTES);
    for (const size of [1_000, 16_384, 65_307, MAX_BODY_BYTES]) {
      assert.deepEqual(await errorOf(await jsonBody(post(chunked(at, size)))), { status: 413, code: 'too_large' }, String(size));
    }
    const far = new TextEncoder().encode(JSON.stringify({ text: 'x'.repeat(MAX_BODY_BYTES * 3) }));
    assert.deepEqual(await errorOf(await jsonBody(post(chunked(far, 50_000)))), { status: 413, code: 'too_large' });
  });
});

describe('fields', () => {
  test('textField: cleaned text, or null for anything else or nothing visible', () => {
    assert.equal(textField('  Ayla\u200B ', 16), 'Ayla');
    assert.equal(textField('x'.repeat(40), 16), 'x'.repeat(16));
    for (const value of ['', '   ', '\u200B', 5, null, undefined, {}, ['Ayla'], true]) assert.equal(textField(value, 16), null);
  });

  test('optional: absent, null, or of the type', () => {
    assert.equal(optional(undefined, 'string'), true);
    assert.equal(optional(null, 'boolean'), true);
    assert.equal(optional('x', 'string'), true);
    assert.equal(optional(false, 'boolean'), true);
    assert.equal(optional('false', 'boolean'), false);
    assert.equal(optional(1, 'string'), false);
    assert.equal(optional({}, 'number'), false);
  });

  test('isIndex: a whole number from 0', () => {
    for (const value of [0, 1, 99]) assert.equal(isIndex(value), true);
    for (const value of [-1, 0.5, NaN, Infinity, 2 ** 53, '1', null, undefined, [1]]) assert.equal(isIndex(value), false, String(value));
  });

  test('roomCode: eight letters and digits, upper-cased; anything else is no room', () => {
    assert.equal(roomCode('abcd2345'), 'ABCD2345');
    for (const id of ['', 'ABC', 'ABCD23456', 'ABCD-234', 'ABCD 234', '../../etc', 'ABCD234\n', 'ÀBCD2345', '__proto__']) {
      assert.equal(roomCode(id), null, JSON.stringify(id));
    }
  });
});

describe('answers', () => {
  test('a refusal names its reason and status; a plain one uses what the route says', async () => {
    assert.deepEqual(await errorOf(refused('host_only', 'ignored')), { status: 403, code: 'host_only' });
    assert.deepEqual(await errorOf(refused('round_changed', 'ignored', 403)), { status: 409, code: 'round_changed' });
    assert.deepEqual(await errorOf(refused('rejected', 'Not a card')), { status: 409, code: 'rejected' });
    assert.deepEqual(await errorOf(refused('rejected', 'Not the owner', 403)), { status: 403, code: 'rejected' });
  });

  test('an unexpected error is a server_error without details', async () => {
    const route = roomRoute('/api/rooms/[id]/vote', async () => {
      throw new Error('redis: WRONGTYPE secret room content');
    });
    const res = await route(post('{}'), { params: Promise.resolve({ id: 'ABCD2345' }) });
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: 'Something went wrong', code: 'server_error' });
  });

  test('the handler\'s own answer is passed on untouched', async () => {
    const answer = Response.json({ ok: true }, { status: 201 });
    const route = roomRoute('/api/rooms', async () => answer);
    assert.equal(await route(post('{}'), undefined), answer);
  });
});

describe('who is asking (roomActor)', () => {
  const props = (id: string) => ({ params: Promise.resolve({ id }) });
  let roomId = '';
  let host = '';

  beforeEach(() => {
    cookieJar.clear();
    requestHeaders.set('x-forwarded-for', `198.51.100.${Math.floor(Math.random() * 250) + 1}`);
    host = randomUUID();
    roomId = createRoom('Sprint', host, 'Host', '').id;
  });

  test('a participant with the room cookie', async () => {
    await issueRoomToken(roomId, host);
    assert.deepEqual(await roomActor(props(roomId)), { roomId, userId: host });
    // The code in the address may be typed in lower case.
    assert.deepEqual(await roomActor(props(roomId.toLowerCase())), { roomId, userId: host });
  });

  test('no cookie, or the cookie of someone not in the room: join again', async () => {
    assert.deepEqual(await errorOf(await roomActor(props(roomId)) as Response), { status: 401, code: 'not_participant' });
    await issueRoomToken(roomId, randomUUID());
    assert.deepEqual(await errorOf(await roomActor(props(roomId)) as Response), { status: 401, code: 'not_participant' });
  });

  test('knowing someone\'s id is not enough: another room\'s cookie does not count here', async () => {
    const other = createRoom('Other', host, 'Host', '').id;
    await issueRoomToken(other, host);
    assert.deepEqual(await errorOf(await roomActor(props(roomId)) as Response), { status: 401, code: 'not_participant' });
  });

  test('someone removed is told so', async () => {
    const guest = randomUUID();
    joinRoom(roomId, { id: guest, name: 'Guest', avatar: '' });
    await issueRoomToken(roomId, guest);
    kickUser(roomId, host, guest);
    assert.deepEqual(await errorOf(await roomActor(props(roomId)) as Response), { status: 403, code: 'kicked' });
  });

  test('a room that is not there, and a code that can not be one', async () => {
    await issueRoomToken('ZZZZ9999', host);
    assert.deepEqual(await errorOf(await roomActor(props('ZZZZ9999')) as Response), { status: 404, code: 'room_not_found' });
    assert.deepEqual(await errorOf(await roomActor(props('nope')) as Response), { status: 404, code: 'room_not_found' });
  });

  test('the per-action limit refuses the request past it', async () => {
    await issueRoomToken(roomId, host);
    const limit = { name: 'unit-nudge', perMinute: 2 };
    assert.ok(!((await roomActor(props(roomId), limit)) instanceof Response));
    assert.ok(!((await roomActor(props(roomId), limit)) instanceof Response));
    const over = await roomActor(props(roomId), limit);
    assert.ok(over instanceof Response);
    assert.equal(over.status, 429);
    assert.equal((await over.json()).code, 'rate_limited');
    assert.ok(Number(over.headers.get('Retry-After')) >= 1);
    // Another action of the same person is counted apart.
    assert.ok(!((await roomActor(props(roomId), { name: 'unit-vote', perMinute: 2 })) instanceof Response));
  });
});

describe('guessing codes', () => {
  test('someone with that room\'s cookie is never counted or blocked', () => {
    const ip = '192.0.2.77';
    for (let i = 0; i < 40; i++) lookupMissed(ip, `MISS${String(i).padStart(4, '0')}`, 'someone');
    assert.equal(lookupBlocked(ip, null), null);
    for (let i = 0; i < 40; i++) lookupMissed(ip, `MISS${String(i).padStart(4, '0')}`, null);
    assert.equal(lookupBlocked(ip, null)?.status, 429);
    assert.equal(lookupBlocked(ip, 'someone'), null);
  });
});
