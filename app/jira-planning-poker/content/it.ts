import type { LandingContent } from '@/app/landingTypes';

const it: LandingContent = {
  breadcrumb: 'Planning poker per Jira',
  title: 'Planning poker per le issue di Jira, senza plugin',
  subtitle: 'Esporta le issue da Jira, stimatele insieme in una stanza gratuita e riporta gli story point in Jira con un file CSV. Nessuna app da installare, nessun amministratore a cui chiedere.',
  sections: [
    {
      blocks: [
        { p: 'Jira ha un campo per gli story point, ma non offre al team un modo per arrivarci insieme. La risposta abituale è un’app del Marketplace, che deve essere installata da un amministratore e spesso richiede anche una licenza e una verifica di sicurezza. Questa pagina mostra l’altra strada: Scrum Poker Online legge il file che Jira esporta già e ne scrive uno che Jira sa rileggere. **Non è un’integrazione con Jira** e non si collega mai al tuo sito Jira. Il punto è proprio questo: niente da installare e nessun accesso da concedere.' },
      ],
    },
    {
      title: 'Passo 1: esporta le issue da Jira',
      blocks: [
        { p: 'In Jira apri la ricerca delle issue (o il filtro del tuo backlog) e restringila a ciò che vuoi stimare: per esempio le storie non ancora stimate del prossimo sprint. Poi esporta il risultato in **CSV**. Va bene qualsiasi esportazione che contenga le colonne **Issue key** e **Summary** (**Chiave** e **Riepilogo**, se il tuo Jira è in italiano); le colonne in più vengono ignorate.' },
        { p: 'Devi stimare solo una manciata di issue? Lascia perdere l’esportazione. Copia le celle con chiave e titolo da un qualsiasi foglio di calcolo, oppure scrivi le storie una per riga, per esempio `SHOP-142 Salvare l’indirizzo di spedizione`.' },
      ],
    },
    {
      title: 'Passo 2: caricale in una stanza',
      blocks: [
        {
          ol: [
            '[Crea una stanza](/) con il tuo nome. Scegli il mazzo che il tuo team usa per gli story point, di solito Scrum o Fibonacci.',
            'Nel pannello **Storie** scegli **Importa file…** e seleziona il CSV. La stanza mostra quante storie ha trovato e quali colonne ha usato; conferma per aggiungerle alla coda.',
            'Condividi il link della stanza. I compagni di team entrano con un nome; a nessuno serve un account.',
          ],
        },
        { p: 'Il file viene letto nel tuo browser. Alla stanza arriva solo il testo di ogni storia, cioè la chiave e il titolo; descrizioni, assegnatari, commenti e tutte le altre colonne restano sul tuo computer. Una coda contiene fino a 100 storie di massimo 140 caratteri ciascuna, quindi i titoli più lunghi vengono troncati.' },
      ],
    },
    {
      title: 'Passo 3: rendi cliccabili le chiavi delle issue',
      blocks: [
        { p: 'Apri le impostazioni della stanza e compila **Link delle issue** con il tuo indirizzo Jira, mettendo `{key}` dove va la chiave:' },
        { example: '`https://your-company.atlassian.net/browse/{key}`' },
        { p: 'Da quel momento ogni chiave presente in una storia, come SHOP-142, diventa un link che apre la issue in una nuova scheda. Ognuno la apre con il proprio accesso a Jira, quindi la stanza non vede mai cosa c’è dietro il link.' },
      ],
    },
    {
      title: 'Passo 4: stimate',
      blocks: [
        { p: 'La prima storia della coda diventa quella corrente. Ognuno sceglie una carta, le carte vengono rivelate insieme e la stanza mostra la distribuzione, la media e un valore suggerito. Dopo la discussione imposta la **stima finale** e vai avanti; la storia successiva arriva da sola. Le storie che si rivelano non ancora pronte si possono saltare e tornano in coda. La [guida](/guide) ripercorre una sessione completa, e [raggiungere il consenso](/blog/estimation-consensus) si occupa dei round in cui le carte non concordano.' },
      ],
    },
    {
      title: 'Passo 5: riporta gli story point in Jira',
      blocks: [
        { p: 'Nella cronologia della sessione scegli **Scarica CSV**. Il file ha una riga per ogni storia stimata:' },
        { example: '`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`' },
        {
          ul: [
            '**Story Points** contiene la stima finale quando è un numero, quindi corrisponde direttamente al campo di Jira. Per una taglia T-shirt o un «?» resta vuota e il valore si trova in **Final**.',
            '**Per poche issue**, il modo più rapido è digitare i numeri in Jira a partire da questo elenco.',
            '**Per molte**, l’importazione CSV di Jira può aggiornare le issue esistenti quando la colonna Issue key viene mappata. Nella maggior parte delle installazioni di Jira questa importazione è riservata agli amministratori, quindi manda a loro il file.',
            '**Per tenerne traccia**, «Copia come Markdown» produce una tabella da incollare in una pagina di Confluence o nel ticket di pianificazione dello sprint.',
          ],
        },
      ],
    },
    {
      title: 'Cosa non fa questa strada',
      blocks: [
        {
          ul: [
            'Non scrive in Jira da sola. L’ultimo passo tocca a te.',
            'Non legge descrizioni, allegati o criteri di accettazione: per quelli c’è il link della issue, che li apre in Jira.',
            'Non si sincronizza. Se il backlog cambia in Jira, esporta di nuovo.',
          ],
        },
        { p: 'Se il tuo team stima ogni giorno e vuole che il numero finisca nella issue nell’istante in cui le carte si girano, un’app del Marketplace è la scelta più adatta. Se stimate una volta per sprint e preferite non aggiungere un’altra app a Jira, questa strada richiede cinque minuti di lavoro e non costa nulla.' },
        { p: 'Jira e Confluence sono marchi di Atlassian. Scrum Poker Online è un progetto indipendente e non è affiliato ad Atlassian né da essa approvato.' },
      ],
    },
  ],
  faqTitle: 'Domande frequenti',
  faq: [
    { q: 'Devo installare qualcosa in Jira?', a: 'No. Esporti un CSV da Jira e lo importi in una stanza nel tuo browser. Al tuo sito Jira non viene aggiunto nulla e per farlo non serve l’approvazione di un amministratore.' },
    { q: 'Scrum Poker Online ottiene l’accesso al mio Jira?', a: 'No. Non si collega mai a Jira. Legge il file che scegli tu, nel tuo browser, e invia alla stanza in cui si trova il tuo team solo le chiavi e i titoli delle issue.' },
    { q: 'Di quali colonne ha bisogno l’importazione?', a: 'Di una riga di intestazione con «Issue key» (o «Key») e «Summary» (o «Title»); vanno bene anche «Chiave» e «Riepilogo» di un Jira in italiano. Vanno bene i file separati da virgole, da punti e virgola e da tabulazioni, così come le celle incollate da un foglio di calcolo.' },
    { q: 'Funziona con Jira Data Center o con altri strumenti di tracciamento?', a: 'Sì. Tutto ciò che sa esportare un CSV con una colonna per la chiave e una per il titolo funziona allo stesso modo: Jira Cloud e Data Center, Azure DevOps, Linear, le issue di GitHub passando da un foglio di calcolo, o un semplice elenco.' },
    { q: 'Per quanto tempo vengono conservati i risultati?', a: 'Una stanza viene eliminata un’ora dopo che tutti sono usciti. Se l’host conserva la stanza, gli ultimi 50 risultati restano disponibili tramite il link di proprietario privato, così il CSV si può scaricare anche in seguito.' },
  ],
  ctaText: 'Hai già l’esportazione pronta? Apri una stanza, importa il file e manda il link al tuo team. Gratis, senza registrazione.',
  ctaLabel: 'Crea una stanza gratuita',
  relatedTitle: 'Continua a leggere',
  related: [
    { href: '/guide', label: 'Come condurre una sessione di Scrum Poker, passo dopo passo' },
    { href: '/blog/remote-sprint-planning', label: 'Pianificare lo sprint da remoto' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist per la pianificazione dello sprint' },
    { href: '/sprint-velocity-calculator', label: 'Calcolatore della velocity dello sprint' },
    { href: '/blog/free-scrum-poker-tools', label: 'Strumenti gratuiti di scrum poker: cosa cercare' },
  ],
};

export default it;
