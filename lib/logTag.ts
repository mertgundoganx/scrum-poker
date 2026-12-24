import { createHmac, randomBytes } from 'node:crypto';

/**
 * Room codes and participant ids as the logs carry them: a keyed tag, not the value.
 *
 * A room code is all it takes to join a room, and logs travel further than the server
 * (a log service, a support ticket). The tag is the same for the same value, so the lines
 * about one room can still be followed, but it does not lead back to the code without
 * ROOM_TOKEN_SECRET. To find a room's lines, compute its tag:
 * `node -e "console.log(require('crypto').createHmac('sha256', process.env.ROOM_TOKEN_SECRET).update('log:CODE').digest('base64url').slice(0, 10))"`
 */
export function logTagger(secret: string): (value: unknown) => unknown {
  // Without a secret the tags hold for this process only: still nothing to join a room with.
  const key = secret || randomBytes(32);
  return value => typeof value === 'string' && value
    ? createHmac('sha256', key).update(`log:${value}`).digest('base64url').slice(0, 10)
    : value;
}

/** The fields that hold a room code or a participant id. */
export const TAGGED_LOG_FIELDS = ['roomId', 'userId', 'creator', 'creatorId', 'targetId', 'from', 'to'] as const;
