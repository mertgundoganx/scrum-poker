import type { LandingContent } from '@/app/landingTypes';

const it: LandingContent = {
  breadcrumb: 'Calcolatore della velocity',
  title: 'Calcolatore della velocity dello sprint',
  subtitle: 'Inserisci gli story point che il tuo team ha completato negli ultimi sprint. Ottieni la media, l’intervallo e il numero di sprint che il resto del backlog richiederà con buona probabilità.',
  sections: [
    {
      blocks: [
        { p: 'La **velocity** è il numero di story point che un team completa in uno sprint. Un solo sprint dice poco; la media degli ultimi, insieme a quanto si discostano tra loro, è il numero più onesto che un team Scrum abbia per pianificare. Inserisci i tuoi valori qui sotto. Il calcolo avviene nel tuo browser e nulla viene salvato o inviato.' },
      ],
    },
    {
      title: 'Come si ottengono i numeri',
      blocks: [
        {
          ul: [
            '**La velocity media** è la somma dei punti completati divisa per il numero di sprint. Conta solo il lavoro che ha soddisfatto la Definition of Done; una storia «quasi finita» conta nello sprint in cui viene finita.',
            '**L’intervallo** va dal tuo sprint più lento al migliore. Volutamente non è nascosto dietro la media: la distanza tra i due dice quanto è incerta la tua previsione.',
            '**La previsione** divide i punti rimasti nel backlog per ciascuno di questi tre ritmi e arrotonda per eccesso a sprint interi, perché un rilascio non esce a metà sprint.',
          ],
        },
        { example: '**Esempio.** Un team ha completato 21, 18, 25 e 23 punti. La media è di 21,8 punti per sprint, l’intervallo va da 18 a 25. Con 120 punti rimasti servono 6 sprint al ritmo medio, 5 se ogni sprint va come il migliore e 7 se ogni sprint va come il più lento. Con sprint di due settimane: circa 12 settimane, due in più o in meno.' },
      ],
    },
    {
      title: 'Quanti sprint inserire',
      blocks: [
        { p: 'Tre è il minimo che valga la pena guardare; la maggior parte dei team si assesta tra cinque e otto. Con meno, basta uno sprint insolito a decidere il risultato; con molti di più, fai la media su un team, una codebase e un modo di stimare che non esistono più. Il calcolatore usa al massimo gli ultimi 24 valori.' },
        { p: 'Lascia nel conto uno sprint insolito, a meno che tu non sia certo che non si ripeterà. Lo sprint in cui mezzo team era malato fa parte di come il tuo team lavora nell’arco di un anno; lo sprint prima che cambiaste la durata degli sprint no.' },
      ],
    },
    {
      title: 'Come leggere la previsione',
      blocks: [
        { p: 'Agli stakeholder comunica l’intervallo, non il numero singolo. «Sei sprint, con ogni probabilità, e comunque tra cinque e sette» è un’affermazione che puoi sostenere; «dodici settimane» diventa una promessa nel momento in cui viene messa per iscritto. Il caso migliore e quello più lento qui sono semplici limiti (ogni sprint come il tuo migliore o come il tuo peggiore), quindi il risultato reale cade quasi sempre tra i due.' },
        { p: 'Una previsione vale quanto il valore del backlog che inserisci. Le storie che nessuno ha ancora stimato, e quelle a cui nessuno ha ancora pensato, non ci sono dentro. I team che tengono traccia di quanto cresce il backlog a ogni sprint scoprono spesso che questo conta più della variabilità della velocity.' },
      ],
    },
    {
      title: 'Cosa non è la velocity',
      blocks: [
        {
          ul: [
            '**Non è un punteggio di produttività.** I punti sono la scala relativa di un singolo team. Un team che ne completa 40 non lavora il doppio di uno che ne completa 20.',
            '**Non è confrontabile tra team**, per lo stesso motivo.',
            '**Non è un obiettivo.** Quando la velocity diventa un traguardo, le stime crescono per raggiungerlo e il numero smette di dirti qualcosa.',
            '**Non è in ore.** Se vuoi vedere la differenza spiegata per bene, leggi [story point o ore](/blog/story-points-vs-hours).',
          ],
        },
        { p: 'La trattazione più ampia, compreso cosa fare quando la velocity oscilla da uno sprint all’altro, è in [Velocity agile e capacità dello sprint](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Una velocity più stabile nasce da stime più stabili',
      blocks: [
        { p: 'Buona parte delle oscillazioni nella velocity di un team viene da stime decise da una o due voci, o da storie troppo grandi per essere stimate. Stimare insieme, con i voti nascosti finché tutti non hanno scelto, le attenua: chi ha dato i voti estremi spiega il proprio ragionamento, e le storie su cui le carte sono molto distanti vengono suddivise prima di entrare in uno sprint. È a questo che serve il [planning poker](/blog/what-is-planning-poker), e per aprire una stanza bastano pochi secondi.' },
      ],
    },
  ],
  faqTitle: 'Domande frequenti',
  faq: [
    { q: 'Come si calcola la velocity dello sprint?', a: 'Somma gli story point di tutto ciò che il team ha completato in uno sprint. Per pianificare usa la media degli ultimi sprint: il totale dei punti completati diviso per il numero di sprint.' },
    { q: 'Qual è una buona velocity?', a: 'Non esiste. La velocity dipende da come un team dimensiona le sue storie, quindi un numero ha senso solo rispetto agli sprint precedenti dello stesso team. Una velocity stabile è più utile di una alta.' },
    { q: 'Le storie non finite contano?', a: 'No. Una storia conta per intero nello sprint in cui soddisfa la Definition of Done, e prima non conta affatto. Assegnare punti parziali fa sembrare il numero più regolare e peggiora la previsione.' },
    { q: 'Bug e attività di manutenzione vanno inclusi?', a: 'Vanno bene entrambe le scelte, purché tu sia coerente. Se il lavoro non stimato occupa una quota costante di ogni sprint, la velocity ne tiene già conto; basta non stimarlo in alcuni sprint sì e in altri no.' },
    { q: 'Posso prevedere una data di rilascio con questo strumento?', a: 'Ottieni un intervallo di sprint e, con la durata dello sprint, un intervallo di settimane. Consideralo una previsione da rivedere a ogni sprint, non una data su cui impegnarti.' },
  ],
  ctaText: 'Stimate insieme il prossimo sprint: voti nascosti, una sola rivelazione, un numero su cui tutto il team è d’accordo. Gratis, senza registrazione.',
  ctaLabel: 'Crea una stanza gratuita',
  relatedTitle: 'Continua a leggere',
  related: [
    { href: '/blog/agile-velocity', label: 'Velocity agile e capacità dello sprint' },
    { href: '/blog/story-points-vs-hours', label: 'Story point o ore' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist per la pianificazione dello sprint' },
    { href: '/fibonacci-planning-poker', label: 'Planning poker con Fibonacci' },
    { href: '/jira-planning-poker', label: 'Planning poker per le issue di Jira' },
    { href: '/sprint-capacity-calculator', label: 'Calcolatore della capacità dello sprint' },
  ],
  velocity: {
    sprints: 'Punti completati negli ultimi sprint',
    sprintsHint: 'Dal più vecchio al più recente, separati da virgole o spazi. Da tre a otto sprint danno una media utile.',
    backlog: 'Punti rimasti nel backlog (facoltativo)',
    weeks: 'Durata dello sprint in settimane (facoltativo)',
    empty: 'Inserisci almeno uno sprint per vedere la tua velocity.',
    resultTitle: 'La tua velocity',
    average: 'Media',
    range: 'Intervallo',
    rangeValue: 'da {min} a {max}',
    perSprint: 'punti per sprint',
    forecastTitle: 'Sprint per completare il backlog',
    likely: 'Al tuo ritmo medio',
    best: 'Se ogni sprint va come il tuo migliore',
    worst: 'Se ogni sprint va come il tuo più lento',
    sprintCount: { one: '{count} sprint', many: '{count} sprint', other: '{count} sprint' },
    weekCount: { one: '{count} settimana', many: '{count} settimane', other: '{count} settimane' },
    withWeeks: '{sprints} (circa {weeks})',
    never: 'Nessuna fine in vista: in quello sprint non è stato completato nulla',
    caveat: 'Una previsione, non un impegno: presuppone che il backlog resti com’è e che il team continui a lavorare come ha fatto finora.',
  },
};

export default it;
