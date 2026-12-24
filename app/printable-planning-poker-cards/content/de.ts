import type { LandingContent } from '@/app/landingTypes';

const de: LandingContent = {
  breadcrumb: 'Karten zum Ausdrucken',
  title: 'Planning-Poker-Karten zum Ausdrucken',
  subtitle: 'Deck auswählen, drucken, an den Linien ausschneiden. Neun Karten pro Seite auf A4 oder US Letter – oder du speicherst den Bogen als PDF.',
  sections: [
    {
      blocks: [
        { p: 'Manchmal sitzt das ganze Team in einem Raum, und Papier ist einfach schöner. Wähle unten ein Deck oder tippe deine eigenen Werte ein und druck es aus. Gedruckt werden **nur die Karten**: keine Kopfzeile, keine Werbung, kein Wasserzeichen. Nichts wird hochgeladen, und anmelden musst du dich nirgends.' },
      ],
    },
    {
      title: 'So wird das gedruckte Deck gut',
      blocks: [
        {
          ol: [
            '**Druck einen Satz pro Person.** Alle brauchen ein vollständiges Deck, um unabhängig abstimmen zu können. Stell die Anzahl der Exemplare im Druckdialog also auf die Zahl der Schätzenden ein, plus einen Satz als Reserve.',
            '**Nimm schweres Papier.** Bei Karton mit 200 bis 250 g/m² scheint der Wert nicht auf der Rückseite durch. Bei normalem Büropapier druckst du auf ein farbiges Blatt oder klebst den Bogen vor dem Schneiden auf ein zweites.',
            '**Lass die Skalierung bei 100 %.** Die Karten sind in drei Spalten und drei Reihen angeordnet. Passt der Druckdialog den Bogen an die Seite an, ist das in Ordnung; noch kleiner sind die Karten über den Tisch hinweg nur schwerer zu lesen.',
            '**Schneide an den gestrichelten Linien.** Eine Schneidemaschine liefert sauberere Kanten als eine Schere und braucht eine Minute pro Bogen.',
            '**Lieber ein PDF?** Wähle im Druckdialog als Ziel (oder Drucker) „Als PDF speichern“. Die Datei enthält denselben Bogen und kann direkt an die Person gehen, die den guten Drucker hat.',
          ],
        },
      ],
    },
    {
      title: 'Welches Deck du drucken solltest',
      blocks: [
        { p: 'Das Werkzeug druckt dieselben Decks, die auch die Online-Räume verwenden. So kann ein Team zwischen Papier und Bildschirm wechseln, ohne seine Skala neu lernen zu müssen.' },
        {
          decks: [
            { title: 'Scrum', cards: '0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100, ?, ☕', desc: 'Die Werte der meisten gedruckten Decks, die es zu kaufen gibt. Dreizehn Karten: zwei Seiten pro Person.' },
            { title: 'Fibonacci', cards: '0, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?, ☕', desc: 'Die reine Folge. Zwölf Karten. Warum die Abstände wachsen, steht unter [Fibonacci-Planning-Poker](/fibonacci-planning-poker).' },
            { title: 'T-Shirt', cards: 'Z, T, XXS, XS, S, M, L, XL, XXL, XXXL, ?, ☕', desc: 'Größen statt Zahlen, für Roadmap-Einträge und gemischte Gruppen. Siehe [T-Shirt-Größen](/t-shirt-sizing).' },
            { title: 'Zweierpotenzen', cards: '0, 1, 2, 4, 8, 16, 32, 64, 128, ?, ☕', desc: 'Elf Karten, jede doppelt so groß wie die vorherige.' },
            { title: 'Eigenes', cards: '2 bis 20 Karten, je bis zu 4 Zeichen', desc: 'Eine Skala von 1 bis 5, S / M / L oder ein Deck aus neun Karten, das auf eine einzige Seite passt.' },
          ],
        },
        { p: 'Wenn du Papier sparen willst: Mit einem eigenen Deck aus neun Karten wie `1, 2, 3, 5, 8, 13, 20, ?, ☕` bekommt jede Person genau eine Seite. Was die einzelnen Werte und die beiden Sonderkarten bedeuten, steht unter [Planning-Poker-Karten](/planning-poker-cards).' },
      ],
    },
    {
      title: 'Eine Runde mit Papierkarten',
      blocks: [
        {
          ol: [
            'Jemand liest die Story vor, und das Team stellt seine Fragen.',
            'Alle wählen eine Karte und legen sie **verdeckt** auf den Tisch. Über Zahlen wird noch nicht gesprochen.',
            'Auf drei werden alle Karten gleichzeitig umgedreht.',
            'Wer am höchsten und wer am niedrigsten geschätzt hat, erklärt die eigenen Gründe. Dann stimmt das Team noch einmal ab oder einigt sich auf einen Wert.',
            'Eine Person schreibt das Ergebnis auf, denn Papierkarten halten nichts fest.',
          ],
        },
        { p: 'Auf das gleichzeitige Aufdecken kommt es an: Es verhindert, dass die erste genannte Zahl alle anderen zu sich hinzieht. Der [Schritt-für-Schritt-Leitfaden](/guide) geht eine Session ausführlicher durch.' },
      ],
    },
    {
      title: 'Wo Papier an seine Grenzen kommt',
      blocks: [
        { p: 'Am besten funktioniert Papier mit einem Team an einem Tisch. Umständlich wird es, sobald sich jemand per Video zuschaltet, niemand mitschreiben will oder im Deck schon wieder die 8 fehlt. Ein Online-Raum übernimmt das Verdecken, das Aufdecken, die Statistik und das Festhalten der Ergebnisse für dich und kostet genauso viel wie das Papier: nichts. Du kannst [in der Demo eine Runde ausprobieren](/demo), ohne etwas anzulegen.' },
      ],
    },
  ],
  faqTitle: 'Häufig gestellte Fragen',
  faq: [
    { q: 'Ist das Deck zum Ausdrucken kostenlos?', a: 'Ja. Es gibt keine Registrierung, kein Wasserzeichen und keine Begrenzung, wie oft du druckst. Die Karten zeichnet dein Browser; an uns wird nichts gesendet.' },
    { q: 'Wie bekomme ich die Karten als PDF?', a: 'Klick auf die Drucken-Schaltfläche und wähle als Ziel „Als PDF speichern“ (oder „Microsoft Print to PDF“). Das bietet jeder aktuelle Browser auf dem Desktop und auf dem Smartphone an.' },
    { q: 'Wie groß sind die Karten?', a: 'Drei nebeneinander und drei untereinander auf der Seite: etwa 60 × 84 mm auf A4 und etwas breiter auf US Letter, also ungefähr so groß wie eine normale Spielkarte. Die genaue Größe hängt von den Rändern deines Druckers ab.' },
    { q: 'Wie viele Sätze brauche ich?', a: 'Einen für jede Person, die mitschätzt. Zuschauer und der Product Owner stimmen meist nicht ab und brauchen deshalb keinen.' },
    { q: 'Kann ich Karten mit eigenen Werten drucken?', a: 'Ja. Wähle „Eigene Karten“ und gib die Werte durch Kommas getrennt ein: bis zu 20 Karten mit je bis zu 4 Zeichen.' },
  ],
  ctaText: 'Ein Teil des Teams arbeitet heute remote? Dann öffne lieber einen Raum: dieselben Decks, verdeckte Stimmen, gespeicherte Ergebnisse. Kostenlos, ohne Registrierung.',
  ctaLabel: 'Kostenlosen Raum erstellen',
  relatedTitle: 'Weiterlesen',
  related: [
    { href: '/planning-poker-cards', label: 'Planning-Poker-Karten und -Decks' },
    { href: '/fibonacci-planning-poker', label: 'Fibonacci-Planning-Poker' },
    { href: '/t-shirt-sizing', label: 'T-Shirt-Größen in der agilen Schätzung' },
    { href: '/guide', label: 'Eine Scrum-Poker-Session Schritt für Schritt leiten' },
    { href: '/sprint-velocity-calculator', label: 'Sprint-Velocity-Rechner' },
  ],
  printCards: {
    deck: 'Deck',
    decks: {
      scrum: 'Scrum (0, ½, 1 … 100)',
      fibonacci: 'Fibonacci (0, 1, 2 … 55)',
      tshirt: 'T-Shirt (XS … XXL)',
      powers: 'Zweierpotenzen (0, 1, 2 … 128)',
      custom: 'Eigene Karten',
    },
    custom: 'Deine Karten',
    customHint: 'Durch Kommas getrennt. Bis zu 20 Karten mit je bis zu 4 Zeichen.',
    print: 'Karten drucken',
    hint: 'Neun Karten pro Seite. Für ein PDF wählst du im Druckdialog „Als PDF speichern“.',
    preview: 'Die Karten, die gedruckt werden',
  },
};

export default de;
