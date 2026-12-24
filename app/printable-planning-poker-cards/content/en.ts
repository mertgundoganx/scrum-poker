import type { LandingContent } from '@/app/landingTypes';

const en: LandingContent = {
  breadcrumb: 'Printable Cards',
  title: 'Printable Planning Poker Cards',
  subtitle: 'Pick a deck, press print, cut along the lines. Nine cards to a page on A4 or Letter, or save the sheet as a PDF.',
  sections: [
    {
      blocks: [
        { p: 'Sometimes the whole team is in one room and paper is simply nicer. Choose a deck below, or type your own values, and print it. The page prints **only the cards**: no header, no adverts, no watermark. Nothing is uploaded and there is nothing to sign up for.' },
      ],
    },
    {
      title: 'How to print a good deck',
      blocks: [
        {
          ol: [
            '**Print one set per person.** Everyone needs a full deck to vote independently, so set the number of copies in the print dialog to the number of estimators, plus one spare.',
            '**Use heavy paper.** 200 to 250 g/m² card stock keeps the value from showing through the back. On ordinary office paper, print on a coloured sheet or glue the sheet to a second one before cutting.',
            '**Keep the scale at 100%.** The cards are laid out three across and three down. An option that fits the sheet to the page is fine too; shrinking further only makes them harder to read across a table.',
            '**Cut along the dashed lines.** A paper trimmer gives cleaner edges than scissors and takes a minute per sheet.',
            '**Want a PDF?** Choose "Save as PDF" as the printer in the print dialog. The file is the same sheet, ready to send to whoever has the good printer.',
          ],
        },
      ],
    },
    {
      title: 'Which deck to print',
      blocks: [
        { p: 'The tool prints the same decks the online rooms use, so a team can move between paper and screen without relearning its scale.' },
        {
          decks: [
            { title: 'Scrum', cards: '0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100, ?, ☕', desc: 'The values on most printed decks you can buy. Thirteen cards: two pages per person.' },
            { title: 'Fibonacci', cards: '0, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?, ☕', desc: 'The plain sequence. Twelve cards. See [Fibonacci planning poker](/fibonacci-planning-poker) for why the gaps grow.' },
            { title: 'T-Shirt', cards: 'Z, T, XXS, XS, S, M, L, XL, XXL, XXXL, ?, ☕', desc: 'Sizes instead of numbers, for roadmap items and mixed groups. See [t-shirt sizing](/t-shirt-sizing).' },
            { title: 'Powers of 2', cards: '0, 1, 2, 4, 8, 16, 32, 64, 128, ?, ☕', desc: 'Eleven cards, each double the last.' },
            { title: 'Your own', cards: '2 to 20 cards, up to 4 characters each', desc: 'A 1 to 5 scale, S / M / L, or a nine-card deck that fits on a single page.' },
          ],
        },
        { p: 'If paper is the priority, a nine-card custom deck such as `1, 2, 3, 5, 8, 13, 20, ?, ☕` gives every person exactly one page. What each value and the two special cards mean is covered in [planning poker cards](/planning-poker-cards).' },
      ],
    },
    {
      title: 'Running a round with paper cards',
      blocks: [
        {
          ol: [
            'Someone reads the story and the team asks its questions.',
            'Everyone picks a card and puts it **face down** on the table. No talking about numbers yet.',
            'On a count of three, all cards are turned over together.',
            'The highest and the lowest explain their thinking, then the team votes again or agrees on a value.',
            'One person writes the result down, because paper cards keep no record.',
          ],
        },
        { p: 'The simultaneous reveal is the whole point: it stops the first number spoken from pulling everyone else towards it. The [step-by-step guide](/guide) goes through a session in more detail.' },
      ],
    },
    {
      title: 'When paper stops working',
      blocks: [
        { p: 'Paper is at its best with one team around one table. It gets awkward as soon as one colleague dials in, when nobody wants to be the note-taker, or when the deck is missing its 8 again. An online room does the hiding, the reveal, the statistics and the record for you, and it costs the same as the paper: nothing. You can [try a round in the demo](/demo) without creating anything.' },
      ],
    },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Is the printable deck free?', a: 'Yes. There is no sign-up, no watermark and no limit on how often you print. The cards are drawn by your browser; nothing is sent to us.' },
    { q: 'How do I get the cards as a PDF?', a: 'Press the print button and choose "Save as PDF" (or "Microsoft Print to PDF") as the destination. Every current desktop and mobile browser offers it.' },
    { q: 'What size are the cards?', a: 'Three across and three down on the page: about 60 × 84 mm on A4 and slightly wider on US Letter, close to a standard playing card. The exact size depends on your printer\'s margins.' },
    { q: 'How many sets do I need?', a: 'One per person who estimates. Observers and the product owner usually do not vote, so they do not need one.' },
    { q: 'Can I print cards with my own values?', a: 'Yes. Choose "Your own cards" and type the values separated by commas: up to 20 cards of up to 4 characters each.' },
  ],
  ctaText: 'Part of the team is remote today? Open a room instead: same decks, hidden votes, results kept. Free, no sign-up.',
  ctaLabel: 'Start a free room',
  relatedTitle: 'Keep reading',
  related: [
    { href: '/planning-poker-cards', label: 'Planning poker cards: values and decks' },
    { href: '/fibonacci-planning-poker', label: 'Fibonacci planning poker' },
    { href: '/t-shirt-sizing', label: 'T-shirt sizing in agile' },
    { href: '/guide', label: 'How to run a Scrum Poker session, step by step' },
    { href: '/sprint-velocity-calculator', label: 'Sprint velocity calculator' },
  ],
  printCards: {
    deck: 'Deck',
    decks: {
      scrum: 'Scrum (0, ½, 1 … 100)',
      fibonacci: 'Fibonacci (0, 1, 2 … 55)',
      tshirt: 'T-Shirt (XS … XXL)',
      powers: 'Powers of 2 (0, 1, 2 … 128)',
      custom: 'Your own cards',
    },
    custom: 'Your cards',
    customHint: 'Separated by commas. Up to 20 cards, up to 4 characters each.',
    print: 'Print the cards',
    hint: 'Nine cards to a page. To get a PDF, choose "Save as PDF" in the print dialog.',
    preview: 'The cards that will be printed',
  },
};

export default en;
