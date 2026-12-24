import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { eventStream } from '@/lib/eventStream';

describe('an event stream', () => {
  test('delivers what is written, in order, and ends when closed', async () => {
    let closed = 0;
    const out = eventStream(() => { closed++; });
    out.write('a');
    out.write('b');
    out.close();
    out.close();
    out.write('late');
    assert.equal(await new Response(out.stream).text(), 'ab');
    assert.equal(closed, 1);
  });

  test('a reader that stopped reading is dropped once its backlog is full, and the backlog freed', async () => {
    let closed = 0;
    const out = eventStream(() => { closed++; }, 1_000);
    const reader = out.stream.getReader();
    for (let i = 0; i < 9; i++) out.write('x'.repeat(100));
    assert.equal(closed, 0);
    assert.equal(out.backlogged(), false);
    out.write('x'.repeat(100));
    assert.equal(closed, 1);
    assert.equal(out.backlogged(), true);
    for (let i = 0; i < 50; i++) out.write('x'.repeat(100));
    assert.equal(closed, 1);
    // Nothing of the backlog is kept for a reader that may never come back.
    // As an AbortError: the server closes the connection without logging a failure.
    await assert.rejects(reader.read(), { name: 'AbortError' });
  });

  test('a reader that keeps up is never dropped, however much is sent', async () => {
    let closed = 0;
    const out = eventStream(() => { closed++; }, 1_000);
    const reader = out.stream.getReader();
    let got = 0;
    for (let i = 0; i < 100; i++) {
      out.write('x'.repeat(400));
      got += (await reader.read()).value?.byteLength ?? 0;
    }
    assert.equal(got, 40_000);
    assert.equal(closed, 0);
  });

  test('the reader going away closes it once', async () => {
    let closed = 0;
    const out = eventStream(() => { closed++; });
    await out.stream.cancel();
    out.close();
    assert.equal(closed, 1);
  });
});
