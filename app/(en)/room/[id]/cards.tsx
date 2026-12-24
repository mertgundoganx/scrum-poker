/**
 * The playing cards: the pip, a card face down, a face with its corner indices (styled by room.css,
 * pc-*).
 */

import { IconCoffee } from '@/app/icons';

/** ♦ drawn, so it is the same shape on every system (the character can come out as an emoji). */
export function Pip({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 10 12" aria-hidden="true" focusable="false" className={className} style={style}>
      <path d="M5 0 9.5 6 5 12 .5 6z" fill="currentColor" />
    </svg>
  );
}

/** A card face down (room.css .pc-back): the red back with its frame, lattice and a white pip. */
export function CardBack({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`pc-back ${className}`}>
      <svg viewBox="-2 -2 14 16" focusable="false" className="relative w-3.5 h-4">
        <path d="M5 0 9.5 6 5 12 .5 6z" fill="#FFFFFF" strokeWidth="3" paintOrder="stroke" strokeLinejoin="round" className="pc-back-pip" />
      </svg>
    </span>
  );
}

/**
 * A playing card's corner index: its value with a pip under it (the bottom one turned, as
 * printed). The value is drawn as generated content, not text: a card's visible text is its
 * one value, as its name says ("Vote 5"), not "5 5 5".
 */
export function CardIndex({ card, corner }: { card: string; corner: 'top' | 'bottom' }) {
  return (
    <span aria-hidden="true"
      className={`pc-index absolute flex flex-col items-center gap-px text-[10px] leading-none font-bold tracking-normal ${corner === 'top' ? 'top-1.5 left-1.5' : 'bottom-1.5 right-1.5 rotate-180'}`}>
      {card === '☕'
        ? <IconCoffee className="w-[1em] h-[1em]" strokeWidth={2.5} />
        : <span data-index={card} className="before:content-[attr(data-index)]" />}
      <Pip className="w-1.5 h-2" />
    </span>
  );
}

// Consensus: where the pips that fly off the result card end up (x, y in px, and their turn).
export const BURST: readonly (readonly [number, number, number])[] = [
  [-50, -40, -25], [50, -40, 25], [-64, 6, -40], [64, 6, 40], [-38, 50, -15], [38, 50, 15],
];

/**
 * A card as shown: ☕ as the line icon (the emoji is a small grey blob on
 * Windows), sized with the text around it; every other card as its text.
 */
export function CardFace({ card }: { card: string }) {
  if (card !== '☕') return card;
  return (
    <>
      <IconCoffee className="inline-block w-[1em] h-[1em] align-[-0.125em]" strokeWidth={2.25} />
      <span className="sr-only">☕</span>
    </>
  );
}

/**
 * A revealed card: a face like the cards in the hand. A big card isn't a bad
 * one, so no colour scale: the cards matching the result take the accent
 * frame (room.css .pc-match), the rest stay plain. In a consensus every card
 * matches, so the whole table turns red: that is the celebration.
 */
export function revealChipClass(card: string, result: string | null): string {
  return card === result ? 'pc-match' : '';
}
