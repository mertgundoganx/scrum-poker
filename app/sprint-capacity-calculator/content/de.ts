import type { LandingContent } from '@/app/landingTypes';

const de: LandingContent = {
  breadcrumb: 'Kapazitätsrechner',
  title: 'Sprint-Kapazitätsrechner',
  subtitle: 'Gib die Teamgröße, die Länge des Sprints und die Abwesenheitstage ein. Du bekommst die Personentage, die ihr wirklich habt, und die Story Points, mit denen ihr planen solltet, wenn du eure Velocity kennst.',
  sections: [
    {
      blocks: [
        { p: '**Kapazität** ist die Zeit, die ein Team für den kommenden Sprint hat: die Personen mal die Arbeitstage, abzüglich der Tage, an denen jemand fehlt, abzüglich des Teils jedes Tages, der nie in die Sprint-Arbeit fließt. Die Velocity sagt dir, was ein gewöhnlicher Sprint liefert; die Kapazität sagt dir, ob der nächste gewöhnlich ist. Trag deine Werte unten ein. Gerechnet wird in deinem Browser, nichts wird gespeichert oder gesendet.' },
      ],
    },
    {
      title: 'So benutzt du den Rechner',
      blocks: [
        {
          ul: [
            '**Teammitglieder** sind die Personen, die an den Sprint-Aufgaben arbeiten. Wer halbtags arbeitet, zählt als 0,5.',
            '**Arbeitstage im Sprint** sind 10 bei einem zweiwöchigen Sprint. Einen Feiertag ziehst du entweder hier ab oder trägst ihn bei den Abwesenheitstagen ein, nicht beides.',
            '**Abwesenheitstage im Team** sind die ganzen Tage Urlaub, Schulung und sonstiger Abwesenheit, über alle zusammengezählt. Fehlen drei Personen je zwei Tage, sind das 6.',
            '**Fokusfaktor** ist der Anteil eines Arbeitstags, der in die Sprint-Arbeit fließt. Lass ihn bei 70, wenn ihr ihn nie gemessen habt.',
            '**Velocity und übliche Personentage** sind optional: eure durchschnittliche Velocity und die verfügbaren Personentage der Sprints, aus denen sie stammt. Mit beiden Werten rechnet der Rechner die Velocity auf diesen Sprint um.',
          ],
        },
        { example: '**Beispiel.** Sechs Personen, ein Sprint mit zehn Arbeitstagen, zusammen acht Abwesenheitstage: 6 × 10 − 8 = 52 verfügbare Personentage. Bei einem Fokusfaktor von 70 % fließen davon 36,4 in die Sprint-Arbeit. Das Team schließt in einem Sprint mit 60 Personentagen üblicherweise 30 Punkte ab, also sollte es diesmal mit etwa 30 × 52 ÷ 60 = 26 Punkten planen.' },
      ],
    },
    {
      title: 'Was der Fokusfaktor bedeutet',
      blocks: [
        { p: 'Niemand verbringt den ganzen Arbeitstag mit Sprint-Aufgaben. Meetings, Reviews für andere Teams, Support-Anfragen, Störungen im Betrieb, Bewerbungsgespräche, E-Mails und die Zeit, die man danach jeweils braucht, um wieder in ein Problem hineinzufinden, gehen alle vom selben Tag ab. Der Fokusfaktor ist das, was übrig bleibt: Bei 70 % stecken in einem Achtstundentag etwa fünfeinhalb Stunden Sprint-Arbeit.' },
        { p: 'Die meisten Teams liegen zwischen 60 und 80 Prozent. Unter 60 ist etwas anderes als der Sprint die Hauptaufgabe des Teams, und das sollte man offen aussprechen. Über 80 wurde die Zahl meist gewählt und nicht gemessen: Sie lässt keinen Platz für einen Krankheitstag, einen kaputten Build oder die Frage einer Kollegin. Ein neues Team oder eines mit viel Support-Arbeit fängt besser bei 60 an.' },
        { p: 'Um euren Wert zu messen, nimm ein paar vergangene Sprints und teile die Stunden, die tatsächlich in Sprint-Arbeit geflossen sind, durch die Stunden, in denen die Leute anwesend waren. Teams, die in Story Points planen, können sich das Messen sparen: Der Fokusfaktor erklärt dann, wo die Tage bleiben, und die Punkte kommen aus der Velocity.' },
      ],
    },
    {
      title: 'Wie Kapazität und Velocity zusammenhängen',
      blocks: [
        { p: 'Die beiden beantworten verschiedene Fragen. Die [Velocity](/sprint-velocity-calculator) blickt zurück: die Punkte, die das Team im Durchschnitt pro Sprint abgeschlossen hat. Die Kapazität blickt nach vorn: die Personen und Tage eines bestimmten Sprints. In der Velocity stecken eure üblichen Meetings, eure üblichen Unterbrechungen und euer üblicher Anteil an Abwesenheiten bereits drin, deshalb ist sie die bessere Basis.' },
        { p: 'Die Kapazität ist die Korrektur für einen Sprint, der nicht gewöhnlich ist. Hat das Team 52 Personentage statt der üblichen 60, plant mit 52 ÷ 60 eurer Velocity. Der Fokusfaktor kürzt sich aus diesem Verhältnis heraus, solange er in beiden Sprints gleich ist; der Vorschlag hier vergleicht deshalb verfügbare Personentage mit verfügbaren Personentagen. Mehr dazu, wie man beides zusammen nutzt, steht in [Agile Velocity erklärt](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Häufige Fehler',
      blocks: [
        {
          ul: [
            '**Mit 100 % planen.** Sechs Personen über zehn Tage sind keine 60 Tage Sprint-Arbeit. Ein Plan, der jede Stunde braucht, scheitert an der ersten Unterbrechung, und das Team lernt, dass der Plan nicht zählt.',
            '**Feiertage und Urlaub vergessen.** Ein einziger Feiertag in einem zweiwöchigen Sprint ist ein Zehntel der Kapazität. Frag vor der Planung nach Urlaub, nicht erst, wenn eine Story stockt.',
            '**Kapazität als Zusage behandeln.** Kapazität ist der Raum, den ihr habt, kein Versprechen, ihn zu füllen. Die Zusage ist das Sprint-Ziel; die Punktzahl ist eine Prognose.',
            '**Leute voll zählen, die nur teilweise da sind.** Eine Teamleitung, die den Großteil der Woche in Meetings sitzt, oder ein Spezialist, den sich drei Teams teilen, ist 0,3 oder 0,5 Personen, nicht 1.',
            '**Jeder Person ein Kontingent zuteilen.** Kapazität ist eine Zahl für das Team. Pro Kopf aufgeteilt wird sie zu Einzelzielen, und die Leute hören auf, einander beim Fertigwerden zu helfen.',
          ],
        },
      ],
    },
    {
      title: 'Von der Kapazität zum Sprint-Plan',
      blocks: [
        { p: 'Die Kapazität sagt, wie viel hineinpasst; sie sagt nicht, was die Stories kosten. Das ergibt sich, wenn ihr sie gemeinsam schätzt, mit verdeckten Stimmen, bis alle gewählt haben, damit die Größe einer Story die Zahl des Teams ist und nicht die einer einzelnen Person. Zieh Stories vom Anfang des Backlogs, bis die Punkte erreichen, was dieser Sprint fasst, und hör dann auf. Den Rest geht die [Checkliste für die Sprint-Planung](/blog/sprint-planning-checklist) Schritt für Schritt durch.' },
      ],
    },
  ],
  faqTitle: 'Häufig gestellte Fragen',
  faq: [
    { q: 'Wie berechne ich die Sprint-Kapazität?', a: 'Multipliziere die Zahl der Personen mit den Arbeitstagen im Sprint und zieh die Abwesenheitstage ab: Das sind die verfügbaren Personentage. Multipliziert mit dem Fokusfaktor ergeben sie die Tage, die in die Sprint-Arbeit fließen.' },
    { q: 'Was ist ein guter Fokusfaktor?', a: 'Für die meisten Teams zwischen 60 und 80 Prozent. Fang mit 70 an, vergleiche über ein paar Sprints den Plan mit dem, was fertig wurde, und passe den Wert an.' },
    { q: 'Wird Kapazität in Stunden oder in Story Points gemessen?', a: 'In Zeit: in Personentagen oder, multipliziert mit den Stunden eines Tages, in Stunden. Story Points kommen aus der Velocity; die Kapazität sagt nur, wie viel eurer üblichen Velocity in diesem Sprint zu erwarten ist.' },
    { q: 'Was ist der Unterschied zwischen Kapazität und Velocity?', a: 'Velocity ist das, was das Team in vergangenen Sprints abgeschlossen hat, in Punkten. Kapazität ist die Zeit, die es im kommenden Sprint hat. Nimm die Velocity als Basis und korrigiere sie mit der Kapazität, wenn der Sprint kürzer ist oder Leute fehlen.' },
    { q: 'Zählen Scrum Master und Product Owner mit?', a: 'Nur mit dem Anteil ihrer Zeit, der in Sprint-Aufgaben fließt. Ein Scrum Master, der die halbe Woche mitentwickelt, zählt als 0,5; ein Product Owner, der nicht an den Aufgaben arbeitet, als 0.' },
  ],
  ctaText: 'Du weißt, wie viel hineinpasst? Schätzt die Stories gemeinsam: verdeckte Stimmen, gemeinsames Aufdecken und eine Zahl, auf die sich das ganze Team geeinigt hat. Kostenlos, ohne Registrierung.',
  ctaLabel: 'Kostenlosen Raum erstellen',
  relatedTitle: 'Weiterlesen',
  related: [
    { href: '/sprint-velocity-calculator', label: 'Sprint-Velocity-Rechner' },
    { href: '/blog/agile-velocity', label: 'Agile Velocity erklärt' },
    { href: '/blog/sprint-planning-checklist', label: 'Checkliste für die Sprint-Planung' },
    { href: '/blog/story-points-vs-hours', label: 'Story Points oder Stunden?' },
    { href: '/jira-planning-poker', label: 'Planning Poker für Jira-Issues' },
  ],
  capacity: {
    people: 'Teammitglieder',
    days: 'Arbeitstage im Sprint',
    daysOff: 'Abwesenheitstage im Team',
    daysOffHint: 'Urlaub, Feiertage und andere ganze Fehltage, über alle zusammengezählt.',
    focus: 'Fokusfaktor (%)',
    focusHint: 'Der Anteil eines Tages, der in die Sprint-Arbeit fließt. Üblich sind 60 bis 80.',
    velocity: 'Durchschnittliche Velocity in Punkten (optional)',
    usual: 'Personentage in einem üblichen Sprint (optional)',
    usualHint: 'Die verfügbaren Personentage der Sprints, aus denen diese Velocity stammt.',
    empty: 'Gib die Teamgröße und die Arbeitstage ein, um eure Kapazität zu sehen.',
    resultTitle: 'Kapazität für diesen Sprint',
    available: 'Verfügbar',
    focused: 'Für Sprint-Arbeit, bei {focus} Fokus',
    personDays: { one: 'Personentag', other: 'Personentage' },
    suggested: 'Punkte für die Planung',
    points: { one: 'Story Point', other: 'Story Points' },
    caveat: 'Ein Ausgangspunkt für die Planung, keine Zusage: eure Velocity, umgerechnet auf die Personentage dieses Sprints.',
  },
};

export default de;
