import type { LandingContent } from '@/app/landingTypes';

const it: LandingContent = {
  breadcrumb: 'Carte da stampare',
  title: 'Carte del planning poker da stampare',
  subtitle: 'Scegli un mazzo, premi Stampa, ritaglia lungo le linee. Nove carte per pagina in A4 o Letter, oppure salva il foglio come PDF.',
  sections: [
    {
      blocks: [
        { p: 'A volte il team è tutto nella stessa stanza e la carta è semplicemente più piacevole. Scegli un mazzo qui sotto, oppure scrivi i tuoi valori, e stampalo. La pagina stampa **solo le carte**: niente intestazione, niente pubblicità, niente filigrana. Non viene caricato nulla e non c’è nessuna registrazione da fare.' },
      ],
    },
    {
      title: 'Come stampare un buon mazzo',
      blocks: [
        {
          ol: [
            '**Stampa un set a testa.** Per votare in modo indipendente ognuno ha bisogno di un mazzo completo: nella finestra di stampa imposta il numero di copie sul numero di persone che stimano, più una di scorta.',
            '**Usa carta pesante.** Con un cartoncino da 200 a 250 g/m² il valore non si vede in trasparenza dal retro. Con la normale carta da ufficio, stampa su un foglio colorato oppure incolla il foglio su un secondo prima di ritagliare.',
            '**Lascia la scala al 100%.** Le carte sono disposte su tre colonne e tre righe. Anche l’opzione che adatta il contenuto alla pagina va bene; rimpicciolirle ancora le rende solo più difficili da leggere da un lato all’altro del tavolo.',
            '**Ritaglia lungo le linee tratteggiate.** Una taglierina dà bordi più puliti delle forbici e richiede un minuto a foglio.',
            '**Preferisci un PDF?** Nella finestra di stampa scegli «Salva come PDF» come destinazione, al posto della stampante. Il file è lo stesso foglio, pronto da mandare a chi ha la stampante buona.',
          ],
        },
      ],
    },
    {
      title: 'Quale mazzo stampare',
      blocks: [
        { p: 'Lo strumento stampa gli stessi mazzi delle stanze online, così il team può passare dalla carta allo schermo senza dover imparare una scala nuova.' },
        {
          decks: [
            { title: 'Scrum', cards: '0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100, ?, ☕', desc: 'I valori della maggior parte dei mazzi stampati in commercio. Tredici carte: due pagine a testa.' },
            { title: 'Fibonacci', cards: '0, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?, ☕', desc: 'La sequenza pura. Dodici carte. In [planning poker con Fibonacci](/fibonacci-planning-poker) trovi spiegato perché gli intervalli crescono.' },
            { title: 'T-shirt', cards: 'Z, T, XXS, XS, S, M, L, XL, XXL, XXXL, ?, ☕', desc: 'Taglie al posto dei numeri, per gli elementi della roadmap e i gruppi misti. Vedi la [stima con le taglie T-shirt](/t-shirt-sizing).' },
            { title: 'Potenze di 2', cards: '0, 1, 2, 4, 8, 16, 32, 64, 128, ?, ☕', desc: 'Undici carte, ognuna il doppio della precedente.' },
            { title: 'Personalizzato', cards: 'da 2 a 20 carte, ognuna fino a 4 caratteri', desc: 'Una scala da 1 a 5, S / M / L, oppure un mazzo di nove carte che sta in una sola pagina.' },
          ],
        },
        { p: 'Se vuoi risparmiare carta, con un mazzo personalizzato di nove carte come `1, 2, 3, 5, 8, 13, 20, ?, ☕` a ogni persona basta esattamente una pagina. Il significato di ogni valore e delle due carte speciali è spiegato in [carte del planning poker](/planning-poker-cards).' },
      ],
    },
    {
      title: 'Un round con le carte stampate',
      blocks: [
        {
          ol: [
            'Qualcuno legge la storia e il team fa le sue domande.',
            'Ognuno sceglie una carta e la appoggia **coperta** sul tavolo. Di numeri non si parla ancora.',
            'Al tre, tutte le carte vengono girate insieme.',
            'Chi ha la carta più alta e chi la più bassa spiegano il proprio ragionamento, poi il team vota di nuovo oppure concorda un valore.',
            'Una persona annota il risultato, perché le carte stampate non tengono traccia di nulla.',
          ],
        },
        { p: 'La rivelazione simultanea è il punto centrale: impedisce al primo numero detto ad alta voce di trascinare con sé tutti gli altri. La [guida passo dopo passo](/guide) descrive una sessione più nel dettaglio.' },
      ],
    },
    {
      title: 'Quando la carta non basta più',
      blocks: [
        { p: 'La carta dà il meglio con un solo team attorno a un solo tavolo. Diventa scomoda non appena un collega partecipa da remoto, quando nessuno vuole prendere appunti o quando al mazzo manca di nuovo l’8. Una stanza online pensa a nascondere i voti, a rivelarli, alle statistiche e alla cronologia, e costa quanto la carta: niente. Puoi [provare un round nella demo](/demo) senza creare nulla.' },
      ],
    },
  ],
  faqTitle: 'Domande frequenti',
  faq: [
    { q: 'Il mazzo da stampare è gratuito?', a: 'Sì. Niente registrazione, niente filigrana e nessun limite al numero di stampe. Le carte le disegna il tuo browser; a noi non viene inviato nulla.' },
    { q: 'Come ottengo le carte in PDF?', a: 'Premi il pulsante di stampa e scegli «Salva come PDF» (oppure «Microsoft Print to PDF») come destinazione. Lo offrono tutti i browser attuali, su computer e su dispositivi mobili.' },
    { q: 'Che dimensioni hanno le carte?', a: 'Tre colonne e tre righe per pagina: circa 60 × 84 mm in A4 e leggermente più larghe in US Letter, all’incirca come una normale carta da gioco. La dimensione esatta dipende dai margini della tua stampante.' },
    { q: 'Quanti set mi servono?', a: 'Uno per ogni persona che stima. Gli osservatori e il product owner di solito non votano, quindi a loro non serve.' },
    { q: 'Posso stampare carte con i miei valori?', a: 'Sì. Scegli «Carte personalizzate» e scrivi i valori separati da virgole: fino a 20 carte, ognuna di massimo 4 caratteri.' },
  ],
  ctaText: 'Oggi una parte del team è da remoto? Apri una stanza: stessi mazzi, voti nascosti, risultati conservati. Gratis, senza registrazione.',
  ctaLabel: 'Crea una stanza gratuita',
  relatedTitle: 'Continua a leggere',
  related: [
    { href: '/planning-poker-cards', label: 'Carte del planning poker: valori e mazzi' },
    { href: '/fibonacci-planning-poker', label: 'Planning poker con Fibonacci' },
    { href: '/t-shirt-sizing', label: 'Stima con le taglie T-shirt nei team agili' },
    { href: '/guide', label: 'Come condurre una sessione di Scrum Poker, passo dopo passo' },
    { href: '/sprint-velocity-calculator', label: 'Calcolatore della velocity dello sprint' },
  ],
  printCards: {
    deck: 'Mazzo',
    decks: {
      scrum: 'Scrum (0, ½, 1 … 100)',
      fibonacci: 'Fibonacci (0, 1, 2 … 55)',
      tshirt: 'T-shirt (XS … XXL)',
      powers: 'Potenze di 2 (0, 1, 2 … 128)',
      custom: 'Carte personalizzate',
    },
    custom: 'Le tue carte',
    customHint: 'Separate da virgole. Fino a 20 carte, ognuna di massimo 4 caratteri.',
    print: 'Stampa le carte',
    hint: 'Nove carte per pagina. Per avere un PDF, scegli «Salva come PDF» nella finestra di stampa.',
    preview: 'Le carte che verranno stampate',
  },
};

export default it;
