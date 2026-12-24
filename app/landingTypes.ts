/**
 * Content of the landing pages (app/landingPages.ts lists them), one file per page and
 * language: app/<page>/content/<language>.ts.
 *
 * Text fields marked "markup" may use three inline forms (see app/InlineMarkup.tsx):
 * **bold**, `card values` and [link text](/path).
 */
import type { Plural } from '@/lib/i18n';

export type LandingBlock =
  /** A paragraph (markup). */
  | { p: string }
  /** A bulleted list (markup items). */
  | { ul: string[] }
  /** A numbered list (markup items). */
  | { ol: string[] }
  /** A worked example in a card (markup). */
  | { example: string }
  /** Size chips with a description each (t-shirt sizes). */
  | { sizes: { size: string; desc: string }[] }
  /** Deck cards: name, card values and a description (markup). */
  | { decks: { title: string; cards: string; desc: string }[] }
  /** Two side-by-side cards, each with a bulleted list. */
  | { compare: { title: string; items: string[] }[] };

export interface LandingSection {
  /** No title: the page's opening paragraph(s). */
  title?: string;
  blocks: LandingBlock[];
}

/** The printable cards tool's own text (app/tools/PrintableCards.tsx). */
export interface PrintCardsLabels {
  /** Label of the deck choice. */
  deck: string;
  decks: { scrum: string; fibonacci: string; tshirt: string; powers: string; custom: string };
  /** Label and hint of the field for a custom deck's cards. */
  custom: string;
  customHint: string;
  /** The button. */
  print: string;
  /** Under the button: paper, cards a page, how to get a PDF. */
  hint: string;
  /** Names the preview for screen readers. */
  preview: string;
}

/** The velocity calculator's own text (app/tools/VelocityCalculator.tsx). */
export interface VelocityLabels {
  /** The field for past sprints, and its hint (how to separate the numbers). */
  sprints: string;
  sprintsHint: string;
  /** Optional fields. */
  backlog: string;
  weeks: string;
  /** Shown until there is a sprint to go by. */
  empty: string;
  resultTitle: string;
  average: string;
  range: string;
  /** "{min} to {max}" */
  rangeValue: string;
  /** "points per sprint", after a number. */
  perSprint: string;
  forecastTitle: string;
  likely: string;
  best: string;
  worst: string;
  /** "{count} sprints"; and with a sprint length, "{sprints} (about {weeks})". */
  sprintCount: Plural;
  weekCount: Plural;
  withWeeks: string;
  /** When the slowest sprint finished nothing: no end date at that pace. */
  never: string;
  /** Under the forecast: what it is and is not. */
  caveat: string;
}

export interface LandingContent {
  /** Current page in the breadcrumb. */
  breadcrumb: string;
  title: string;
  subtitle: string;
  sections: LandingSection[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  ctaText: string;
  ctaLabel: string;
  relatedTitle: string;
  related: { href: string; label: string }[];
  /** The text of the page's tool, on the pages that have one (shown after the opening section). */
  printCards?: PrintCardsLabels;
  velocity?: VelocityLabels;
}
