import { voteEarly, settleEarly, roomForActor } from '@/lib/store';
import { jsonBody, optional, refused, roomActor, roomError, roomRoute, textField } from '@/lib/roomRequest';
import { MAX_STORY } from '@/lib/limits';
import { syncKeptRoom, syncKeptVotes } from '@/lib/keptRooms';

/**
 * Votes cast ahead, before a story's round. { item, card } votes on the queued
 * story `item`; without `card` the vote is taken back. { settle: true } records
 * every queued story on which all who voted ahead agree (whoever runs the round).
 */
export const POST = roomRoute('early', async (
  request: Request,
  props: { params: Promise<{ id: string }> }
) => {
  const actor = await roomActor(props, { name: 'early', perMinute: 120 });
  if (actor instanceof Response) return actor;
  const { roomId, userId } = actor;

  const body = await jsonBody(request);
  if (body instanceof Response) return body;
  if (!optional(body.settle, 'boolean')) return roomError('invalid', 'settle must be a boolean', 400);
  if (body.settle === true) {
    const room = settleEarly(roomId, userId);
    if (typeof room === 'string') return refused(room, 'Cannot record the agreed stories');
    syncKeptRoom(room, userId);
    return Response.json(roomForActor(room, userId, true));
  }

  const item = textField(body.item, MAX_STORY);
  if (!item) return roomError('invalid', 'item must be a queued story', 400);
  const { card } = body;
  if (card !== undefined && card !== null && card !== '' && typeof card !== 'string') {
    return roomError('invalid', 'card must be a string', 400);
  }
  const room = voteEarly(roomId, userId, item, card ? card as string : null);
  if (typeof room === 'string') return refused(room, 'That card is not in the deck');
  syncKeptVotes(room);
  return Response.json(roomForActor(room, userId));
});
