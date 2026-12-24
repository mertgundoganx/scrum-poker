import type { LandingContent } from '@/app/landingTypes';

const it: LandingContent = {
  breadcrumb: 'Calcolatore della capacità',
  title: 'Calcolatore della capacità dello sprint',
  subtitle: 'Inserisci la dimensione del team, la durata dello sprint e i giorni di assenza. Ottieni i giorni-persona che avete davvero e, se conosci la vostra velocity, gli story point da pianificare.',
  sections: [
    {
      blocks: [
        { p: 'La **capacità** è il tempo che un team ha per lo sprint in arrivo: le persone per i giorni lavorativi, meno i giorni in cui qualcuno è assente, meno la parte di ogni giornata che non va mai al lavoro dello sprint. La velocity ti dice che cosa consegna uno sprint tipico; la capacità ti dice se il prossimo è tipico. Inserisci i tuoi valori qui sotto. Il calcolo avviene nel tuo browser e nulla viene salvato o inviato.' },
      ],
    },
    {
      title: 'Come usare il calcolatore',
      blocks: [
        {
          ul: [
            '**I membri del team** sono le persone che lavorano sugli elementi dello sprint. Chi lavora a metà tempo conta 0,5.',
            '**I giorni lavorativi dello sprint** sono 10 per uno sprint di due settimane. Un giorno festivo si toglie qui oppure si aggiunge ai giorni di assenza, non entrambe le cose.',
            '**I giorni di assenza del team** sono le giornate intere di ferie, formazione e altre assenze, sommate su tutti. Tre persone assenti due giorni ciascuna fanno 6.',
            '**Il fattore di focus** è la quota di una giornata lavorativa che va al lavoro dello sprint. Lascialo a 70 se non l’avete mai misurato.',
            '**La velocity e i giorni-persona abituali** sono facoltativi: la vostra velocity media e i giorni-persona disponibili degli sprint da cui deriva. Con entrambi, il calcolatore riporta la velocity a questo sprint.',
          ],
        },
        { example: '**Esempio.** Sei persone, uno sprint di dieci giorni lavorativi, otto giorni di assenza in tutto: 6 × 10 − 8 = 52 giorni-persona disponibili. Con un fattore di focus del 70%, 36,4 vanno al lavoro dello sprint. Il team di solito completa 30 punti in uno sprint da 60 giorni-persona, quindi stavolta dovrebbe pianificarne circa 30 × 52 ÷ 60 = 26.' },
      ],
    },
    {
      title: 'Che cosa significa il fattore di focus',
      blocks: [
        { p: 'Nessuno passa l’intera giornata sugli elementi dello sprint. Riunioni, revisioni per altri team, richieste di supporto, incidenti in produzione, colloqui, e-mail e il tempo che serve ogni volta per rientrare in un problema escono tutti dalla stessa giornata. Il fattore di focus è quello che resta: al 70%, una giornata di otto ore contiene circa cinque ore e mezza di lavoro dello sprint.' },
        { p: 'La maggior parte dei team si colloca tra il 60 e l’80%. Sotto il 60, il lavoro principale del team è qualcosa di diverso dallo sprint, ed è bene dirlo apertamente. Sopra l’80, di solito il numero è stato scelto e non misurato: non lascia spazio a un giorno di malattia, a una build rotta o alla domanda di un collega. A un team nuovo, o con molto supporto da fare, conviene partire dal 60.' },
        { p: 'Per misurare il vostro, prendi alcuni sprint passati e dividi le ore effettivamente dedicate al lavoro dello sprint per le ore di presenza. I team che pianificano in story point possono fare a meno della misura: il fattore di focus spiega allora dove finiscono le giornate, e i punti arrivano dalla velocity.' },
      ],
    },
    {
      title: 'Come si legano capacità e velocity',
      blocks: [
        { p: 'Le due rispondono a domande diverse. La [velocity](/sprint-velocity-calculator) guarda indietro: i punti che il team ha completato per sprint, in media. La capacità guarda avanti: le persone e i giorni di uno sprint preciso. La velocity contiene già le vostre riunioni abituali, le interruzioni abituali e la quota abituale di assenze, ed è per questo la base migliore.' },
        { p: 'La capacità è la correzione per uno sprint che non è tipico. Se il team ha 52 giorni-persona invece dei soliti 60, pianifica 52 ÷ 60 della velocity. Il fattore di focus si semplifica in questo rapporto finché è lo stesso nei due sprint, perciò il suggerimento confronta giorni-persona disponibili con giorni-persona disponibili. Su come usare insieme le due misure trovi di più in [Velocity agile e capacità dello sprint](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Errori comuni',
      blocks: [
        {
          ul: [
            '**Pianificare al 100%.** Sei persone per dieci giorni non sono 60 giorni di lavoro dello sprint. Un piano che ha bisogno di ogni ora salta alla prima interruzione, e il team impara che il piano non conta.',
            '**Dimenticare festività e ferie.** Un solo giorno festivo in uno sprint di due settimane è un decimo della capacità. Chiedi delle ferie prima della pianificazione, non quando una storia si blocca.',
            '**Trattare la capacità come un impegno.** La capacità è lo spazio che avete, non la promessa di riempirlo. L’impegno è l’obiettivo dello sprint; il numero di punti è una previsione.',
            '**Contare per intero chi c’è solo in parte.** Un responsabile che passa gran parte della settimana in riunione, o uno specialista condiviso fra tre team, vale 0,3 o 0,5 persone, non 1.',
            '**Assegnare una quota a ciascuno.** La capacità è un numero del team. Divisa per persona diventa un insieme di obiettivi individuali, e le persone smettono di aiutarsi a finire.',
          ],
        },
      ],
    },
    {
      title: 'Dalla capacità al piano dello sprint',
      blocks: [
        { p: 'La capacità dice quanto lavoro ci sta; non dice quanto costano le storie. Questo viene dallo stimarle insieme, con i voti nascosti finché tutti hanno scelto, così che la dimensione di una storia sia il numero del team e non quello di una sola persona. Prendi le storie dalla cima del backlog finché i punti raggiungono ciò che questo sprint può contenere, poi fermati. La [checklist per la pianificazione dello sprint](/blog/sprint-planning-checklist) spiega il resto passo per passo.' },
      ],
    },
  ],
  faqTitle: 'Domande frequenti',
  faq: [
    { q: 'Come si calcola la capacità dello sprint?', a: 'Moltiplica il numero di persone per i giorni lavorativi dello sprint e sottrai i giorni di assenza: sono i giorni-persona disponibili. Moltiplicali per il fattore di focus per ottenere i giorni che vanno al lavoro dello sprint.' },
    { q: 'Qual è un buon fattore di focus?', a: 'Tra il 60 e l’80% per la maggior parte dei team. Parti dal 70, poi confronta per alcuni sprint il piano con ciò che è stato completato e correggi.' },
    { q: 'La capacità si misura in ore o in story point?', a: 'In tempo: in giorni-persona, oppure in ore se moltiplichi per le ore di una giornata. Gli story point arrivano dalla velocity; la capacità dice solo quanta parte della velocity abituale aspettarsi in questo sprint.' },
    { q: 'Qual è la differenza tra capacità e velocity?', a: 'La velocity è ciò che il team ha completato negli sprint passati, in punti. La capacità è il tempo che ha nello sprint in arrivo. Usa la velocity come base e correggila con la capacità quando lo sprint è più corto o ci sono persone assenti.' },
    { q: 'Scrum Master e Product Owner vanno contati?', a: 'Solo per la quota del loro tempo che va agli elementi dello sprint. Uno Scrum Master che per metà settimana sviluppa conta 0,5; un Product Owner che non lavora sugli elementi conta 0.' },
  ],
  ctaText: 'Sai quanto lavoro ci sta? Stimate insieme le storie: voti nascosti, una sola rivelazione, un numero su cui tutto il team è d’accordo. Gratis, senza registrazione.',
  ctaLabel: 'Crea una stanza gratuita',
  relatedTitle: 'Continua a leggere',
  related: [
    { href: '/sprint-velocity-calculator', label: 'Calcolatore della velocity dello sprint' },
    { href: '/blog/agile-velocity', label: 'Velocity agile e capacità dello sprint' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist per la pianificazione dello sprint' },
    { href: '/blog/story-points-vs-hours', label: 'Story point o ore' },
    { href: '/jira-planning-poker', label: 'Planning poker per le issue di Jira' },
  ],
  capacity: {
    people: 'Membri del team',
    days: 'Giorni lavorativi dello sprint',
    daysOff: 'Giorni di assenza del team',
    daysOffHint: 'Ferie, festività e altre giornate intere di assenza, sommate su tutti.',
    focus: 'Fattore di focus (%)',
    focusHint: 'La quota di una giornata che va al lavoro dello sprint. Di solito tra 60 e 80.',
    velocity: 'Velocity media in punti (facoltativo)',
    usual: 'Giorni-persona di uno sprint tipico (facoltativo)',
    usualHint: 'I giorni-persona disponibili degli sprint da cui deriva questa velocity.',
    empty: 'Inserisci la dimensione del team e i giorni lavorativi per vedere la vostra capacità.',
    resultTitle: 'Capacità per questo sprint',
    available: 'Disponibili',
    focused: 'Per il lavoro dello sprint, con un focus del {focus}',
    personDays: { one: 'giorno-persona', many: 'giorni-persona', other: 'giorni-persona' },
    suggested: 'Punti da pianificare',
    points: { one: 'story point', many: 'story point', other: 'story point' },
    caveat: 'Un punto di partenza per la pianificazione, non un impegno: la vostra velocity, riportata ai giorni-persona di questo sprint.',
  },
};

export default it;
