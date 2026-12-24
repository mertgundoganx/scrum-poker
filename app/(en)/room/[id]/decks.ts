import type { DeckType } from '@/lib/store';
import type { useLanguage } from '@/app/LanguageProvider';
import { IconLayers, IconHash, IconShirt, IconZap, IconPencil } from '@/app/icons';
import type { DeckOption } from './RoomMoreMenu';

type Text = ReturnType<typeof useLanguage>['t'];

/** The decks a room can play with, as the pickers list them. */
export function deckOptionsFor(t: Text): DeckOption[] {
  return [
    { value: 'scrum', label: t.deckScrum, Icon: IconLayers },
    { value: 'fibonacci', label: t.deckFibonacci, Icon: IconHash },
    { value: 'tshirt', label: t.deckTshirt, Icon: IconShirt },
    { value: 'powers', label: t.deckPowers, Icon: IconZap },
    { value: 'custom', label: t.deckCustomLabel, Icon: IconPencil },
  ];
}

export function deckLabelFor(t: Text, value: DeckType): string {
  return deckOptionsFor(t).find(o => o.value === value)?.label ?? value;
}
