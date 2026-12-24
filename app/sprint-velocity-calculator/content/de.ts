import type { LandingContent } from '@/app/landingTypes';

const de: LandingContent = {
  breadcrumb: 'Velocity-Rechner',
  title: 'Sprint-Velocity-Rechner',
  subtitle: 'Gib die Story Points ein, die dein Team in den letzten Sprints abgeschlossen hat. Du bekommst den Durchschnitt, die Spanne und eine Prognose, wie viele Sprints der Rest des Backlogs voraussichtlich braucht.',
  sections: [
    {
      blocks: [
        { p: '**Velocity** ist die Zahl der Story Points, die ein Team in einem Sprint abschließt. Ein einzelner Sprint sagt wenig aus; der Durchschnitt der letzten paar Sprints, zusammen mit ihrer Streuung, ist die ehrlichste Planungszahl, die ein Scrum-Team hat. Trag deine Werte unten ein. Gerechnet wird in deinem Browser, nichts wird gespeichert oder gesendet.' },
      ],
    },
    {
      title: 'So werden die Zahlen berechnet',
      blocks: [
        {
          ul: [
            '**Durchschnittliche Velocity** ist die Summe der abgeschlossenen Punkte, geteilt durch die Zahl der Sprints. Es zählt nur Arbeit, die die Definition of Done erfüllt hat; eine Story, die „fast fertig“ ist, zählt in dem Sprint, in dem sie fertig wird.',
            '**Spanne** sind dein langsamster und dein bester Sprint. Sie wird bewusst nicht hinter dem Durchschnitt versteckt: Der Abstand zwischen beiden zeigt, wie unsicher deine Prognose ist.',
            '**Prognose** teilt die im Backlog verbleibenden Punkte durch jeden dieser drei Werte und rundet auf ganze Sprints auf, denn ein Release wird nicht mitten im Sprint ausgeliefert.',
          ],
        },
        { example: '**Beispiel.** Ein Team hat 21, 18, 25 und 23 Punkte abgeschlossen. Der Durchschnitt liegt bei 21,8 Punkten pro Sprint, die Spanne bei 18 bis 25. Bei 120 verbleibenden Punkten sind das 6 Sprints im Durchschnittstempo, 5, wenn jeder Sprint so läuft wie der beste, und 7, wenn jeder so läuft wie der langsamste. Bei zweiwöchigen Sprints: etwa 12 Wochen, plus oder minus zwei.' },
      ],
    },
    {
      title: 'Wie viele Sprints du eingeben solltest',
      blocks: [
        { p: 'Ab drei Sprints lohnt sich der Blick überhaupt erst, bei fünf bis acht landen die meisten Teams. Mit weniger entscheidet ein einziger ungewöhnlicher Sprint über das Ergebnis; mit deutlich mehr bildest du den Durchschnitt über ein Team, eine Codebasis und eine Art zu schätzen, die es so nicht mehr gibt. Der Rechner verwendet höchstens die letzten 24 Werte.' },
        { p: 'Lass einen ungewöhnlichen Sprint drin, solange du nicht sicher bist, dass er sich nicht wiederholt. Der Sprint, in dem das halbe Team krank war, gehört zu dem Bild, wie dein Team übers Jahr hinweg arbeitet; der Sprint vor der Umstellung der Sprint-Länge nicht.' },
      ],
    },
    {
      title: 'Die Prognose richtig lesen',
      blocks: [
        { p: 'Nenne Stakeholdern die Spanne, nicht die einzelne Zahl. „Am wahrscheinlichsten sechs Sprints, mindestens fünf und höchstens sieben“ ist eine Aussage, hinter der du stehen kannst; „zwölf Wochen“ wird zum Versprechen, sobald es irgendwo geschrieben steht. Der beste und der langsamste Fall sind hier einfache Grenzen – jeder Sprint wie dein bester oder wie dein schlechtester –, deshalb liegt das tatsächliche Ergebnis fast immer dazwischen.' },
        { p: 'Eine Prognose ist nur so gut wie die Backlog-Zahl, die du eingibst. Stories, die noch niemand geschätzt hat, und solche, an die noch niemand gedacht hat, stecken nicht darin. Teams, die verfolgen, um wie viel ihr Backlog pro Sprint wächst, stellen oft fest, dass das mehr ausmacht als die Streuung der Velocity.' },
      ],
    },
    {
      title: 'Was Velocity nicht ist',
      blocks: [
        {
          ul: [
            '**Keine Produktivitätskennzahl.** Punkte sind die eigene, relative Skala eines Teams. Ein Team, das 40 abschließt, leistet nicht doppelt so viel wie eines, das 20 abschließt.',
            '**Nicht zwischen Teams vergleichbar**, aus demselben Grund.',
            '**Kein Ziel.** Sobald die Velocity zur Vorgabe wird, wachsen die Schätzungen ihr entgegen, und die Zahl sagt nichts mehr aus.',
            '**Keine Stunden.** Wenn du den Unterschied ausführlich nachlesen möchtest: [Story Points oder Stunden?](/blog/story-points-vs-hours).',
          ],
        },
        { p: 'Die ausführliche Fassung, auch dazu, was du tun kannst, wenn die Velocity von Sprint zu Sprint schwankt, steht in [Agile Velocity erklärt](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Eine stabilere Velocity beginnt mit stabileren Schätzungen',
      blocks: [
        { p: 'Ein großer Teil der Schwankungen in der Velocity eines Teams kommt von Schätzungen, hinter denen nur ein oder zwei Stimmen stehen, oder von Stories, die zum Schätzen eigentlich zu groß waren. Gemeinsames Schätzen, bei dem die Stimmen verdeckt bleiben, bis alle gewählt haben, gleicht das aus: Die Ausreißer erklären sich, und Stories, bei denen die Karten weit auseinanderliegen, werden aufgeteilt, bevor sie in einen Sprint kommen. Genau dafür gibt es [Planning Poker](/blog/what-is-planning-poker), und ein Raum ist in wenigen Sekunden geöffnet.' },
      ],
    },
  ],
  faqTitle: 'Häufig gestellte Fragen',
  faq: [
    { q: 'Wie berechne ich die Sprint-Velocity?', a: 'Addiere die Story Points von allem, was das Team in einem Sprint abgeschlossen hat. Für die Planung nimmst du den Durchschnitt der letzten paar Sprints: die Summe der abgeschlossenen Punkte, geteilt durch die Zahl der Sprints.' },
    { q: 'Was ist eine gute Velocity?', a: 'Die gibt es nicht. Die Velocity hängt davon ab, wie ein Team seine Stories bemisst; eine Zahl sagt deshalb nur im Vergleich mit früheren Sprints desselben Teams etwas aus. Eine stabile Velocity ist nützlicher als eine hohe.' },
    { q: 'Zählen unfertige Stories mit?', a: 'Nein. Eine Story zählt vollständig in dem Sprint, in dem sie die Definition of Done erfüllt, und vorher gar nicht. Teilpunkte lassen die Zahl glatter aussehen und machen die Prognose schlechter.' },
    { q: 'Sollten Bugs und Routineaufgaben mitgezählt werden?', a: 'Beides funktioniert, solange du konsequent bleibst. Wenn ungeschätzte Arbeit in jedem Sprint einen gleichbleibenden Anteil einnimmt, steckt sie bereits in der Velocity; schätze sie nur nicht in manchen Sprints und in anderen nicht.' },
    { q: 'Kann ich damit einen Release-Termin vorhersagen?', a: 'Du bekommst eine Spanne in Sprints und mit der Sprint-Länge eine Spanne in Wochen. Behandle sie als Prognose, die du nach jedem Sprint anpasst, nicht als Termin, auf den du dich festlegst.' },
  ],
  ctaText: 'Schätzt den nächsten Sprint gemeinsam: verdeckte Stimmen, gemeinsames Aufdecken und eine Zahl, auf die sich das ganze Team geeinigt hat. Kostenlos, ohne Registrierung.',
  ctaLabel: 'Kostenlosen Raum erstellen',
  relatedTitle: 'Weiterlesen',
  related: [
    { href: '/blog/agile-velocity', label: 'Agile Velocity erklärt' },
    { href: '/blog/story-points-vs-hours', label: 'Story Points oder Stunden?' },
    { href: '/blog/sprint-planning-checklist', label: 'Checkliste für die Sprint-Planung' },
    { href: '/fibonacci-planning-poker', label: 'Fibonacci-Planning-Poker' },
    { href: '/jira-planning-poker', label: 'Planning Poker für Jira-Issues' },
    { href: '/sprint-capacity-calculator', label: 'Sprint-Kapazitätsrechner' },
  ],
  velocity: {
    sprints: 'Abgeschlossene Punkte in deinen letzten Sprints',
    sprintsHint: 'Der älteste zuerst, durch Kommas oder Leerzeichen getrennt. Drei bis acht Sprints ergeben einen brauchbaren Durchschnitt.',
    backlog: 'Verbleibende Punkte im Backlog (optional)',
    weeks: 'Sprint-Länge in Wochen (optional)',
    empty: 'Gib mindestens einen Sprint ein, um deine Velocity zu sehen.',
    resultTitle: 'Deine Velocity',
    average: 'Durchschnitt',
    range: 'Spanne',
    rangeValue: '{min} bis {max}',
    perSprint: 'Punkte pro Sprint',
    forecastTitle: 'Sprints bis zum Ende des Backlogs',
    likely: 'In deinem Durchschnittstempo',
    best: 'Wenn jeder Sprint so läuft wie dein bester',
    worst: 'Wenn jeder Sprint so läuft wie dein langsamster',
    sprintCount: { one: '{count} Sprint', other: '{count} Sprints' },
    weekCount: { one: '{count} Woche', other: '{count} Wochen' },
    withWeeks: '{sprints} (etwa {weeks})',
    never: 'Kein Ende in Sicht: In diesem Sprint wurde nichts abgeschlossen',
    caveat: 'Eine Prognose, keine Zusage: Sie setzt voraus, dass das Backlog bleibt, wie es ist, und das Team so weiterarbeitet wie bisher.',
  },
};

export default de;
