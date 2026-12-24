/**
 * The body of a server-sent event stream, with a bound on what waits to be read.
 *
 * A client that stops reading keeps its connection open, so nothing tells us it is
 * gone, and every update written for it would wait in memory for as long as the room
 * goes on. Past `maxBacklog` bytes unread the stream is dropped and what was waiting
 * freed: a page that was only slow reconnects and gets the room afresh.
 */

// A full room (history, queue, 50 people) is well under 100 KB: this is several of those.
export const MAX_BACKLOG_BYTES = 512 * 1024;

export interface EventStream {
  stream: ReadableStream<Uint8Array>;
  /** Queue text for the reader; nothing happens once the stream is closed. */
  write(chunk: string): void;
  /** End the stream after what is queued. Safe to call again. */
  close(): void;
  /** Whether the stream was dropped for its backlog. */
  backlogged(): boolean;
}

/** `onClose` runs once, however the stream ends: closed, dropped, or left by its reader. */
export function eventStream(onClose: () => void, maxBacklog = MAX_BACKLOG_BYTES): EventStream {
  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
  let done = false;
  let dropped = false;

  const finish = (): boolean => {
    if (done) return false;
    done = true;
    onClose();
    return true;
  };
  const stream = new ReadableStream<Uint8Array>({
    start(c) { controller = c; },
    cancel() { finish(); },
  }, new ByteLengthQueuingStrategy({ highWaterMark: maxBacklog }));

  return {
    stream,
    write(chunk) {
      if (done || !controller) return;
      controller.enqueue(encoder.encode(chunk));
      if ((controller.desiredSize ?? 0) > 0) return;
      dropped = true;
      finish();
      // error(), not close(): it lets go of the queue, which close() would keep for as long
      // as the connection stays open. Next logs it as "failed to pipe response", once.
      controller.error(new Error('Event stream dropped: the client stopped reading'));
    },
    close() {
      if (finish()) controller?.close();
    },
    backlogged: () => dropped,
  };
}
