/**
 * A link that opens the home page with a new room already set up:
 * /new?name=Sprint+42&deck=fibonacci (or ?deck=custom&cards=S,M,L). For a
 * bookmark, a calendar entry or a chat workflow of whoever opens the rooms.
 * It fills the form in and creates nothing: the visitor still presses the
 * button, so a link preview or a crawler never opens a room. No imports the
 * browser can't use.
 */

import { cleanCustomCards, cutText, isDeckType, splitCardInput, type DeckType } from '@/lib/deck';
import { MAX_ROOM_NAME, MIN_CUSTOM_CARDS } from '@/lib/limits';

export interface RoomSetup {
  /** The room's name, cleaned like any typed one. */
  name?: string;
  deck?: DeckType;
  /** A custom deck's cards as the form's field takes them ("S, M, L"). */
  cards?: string;
}

/** What a query string says about the room to set up; anything it gets wrong is left out. */
export function roomSetupFromQuery(search: string): RoomSetup {
  const params = new URLSearchParams(search);
  const setup: RoomSetup = {};
  const name = cutText(params.get('name') ?? '', MAX_ROOM_NAME);
  if (name) setup.name = name;
  const deck = params.get('deck');
  if (isDeckType(deck) && deck !== 'custom') setup.deck = deck;
  // A custom deck only with cards that make one.
  const cards = cleanCustomCards(splitCardInput(params.get('cards') ?? ''));
  if ((deck === 'custom' || (!deck && cards.length > 0)) && cards.length >= MIN_CUSTOM_CARDS) {
    setup.deck = 'custom';
    setup.cards = cards.join(', ');
  }
  return setup;
}
