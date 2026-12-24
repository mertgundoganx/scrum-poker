import type { LandingContent } from '@/app/landingTypes';

const fr: LandingContent = {
  breadcrumb: 'Cartes à imprimer',
  title: 'Cartes de planning poker à imprimer',
  subtitle: 'Choisissez un jeu, lancez l’impression, découpez le long des traits. Neuf cartes par page, en A4 ou en Letter ; vous pouvez aussi enregistrer la planche en PDF.',
  sections: [
    {
      blocks: [
        { p: 'Parfois toute l’équipe est dans la même pièce, et le papier est tout simplement plus agréable. Choisissez un jeu ci-dessous, ou saisissez vos propres valeurs, puis imprimez-le. La page n’imprime **que les cartes** : ni en-tête, ni publicité, ni filigrane. Rien n’est envoyé sur un serveur et il n’y a aucune inscription.' },
      ],
    },
    {
      title: 'Comment imprimer un beau jeu',
      blocks: [
        {
          ol: [
            '**Imprimez un jeu par personne.** Chacun a besoin d’un jeu complet pour voter de façon indépendante : dans la boîte de dialogue d’impression, réglez le nombre de copies sur le nombre de personnes qui estiment, plus un jeu de secours.',
            '**Utilisez du papier épais.** Un papier cartonné de 200 à 250 g/m² empêche la valeur de se voir par transparence. Sur du papier de bureau ordinaire, imprimez sur une feuille de couleur ou collez la feuille sur une seconde avant de découper.',
            '**Gardez l’échelle à 100 %.** Les cartes sont disposées par trois en largeur et trois en hauteur. L’option d’ajustement à la page convient aussi ; les réduire davantage ne fait que les rendre plus difficiles à lire d’un bout à l’autre de la table.',
            '**Découpez le long des pointillés.** Un massicot donne des bords plus nets que des ciseaux et ne prend qu’une minute par feuille.',
            '**Vous préférez un PDF ?** Dans la boîte de dialogue d’impression, choisissez « Enregistrer au format PDF » comme imprimante. Le fichier contient la même planche, prête à être envoyée à la personne qui dispose d’une bonne imprimante.',
          ],
        },
      ],
    },
    {
      title: 'Quel jeu imprimer',
      blocks: [
        { p: 'L’outil imprime les mêmes jeux que ceux des salles en ligne : une équipe peut donc passer du papier à l’écran sans réapprendre son échelle.' },
        {
          decks: [
            { title: 'Scrum', cards: '0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100, ?, ☕', desc: 'Les valeurs de la plupart des jeux imprimés vendus dans le commerce. Treize cartes : deux pages par personne.' },
            { title: 'Fibonacci', cards: '0, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?, ☕', desc: 'La suite telle quelle. Douze cartes. Voir le [planning poker Fibonacci](/fibonacci-planning-poker) pour comprendre pourquoi les écarts grandissent.' },
            { title: 'T-shirt', cards: 'Z, T, XXS, XS, S, M, L, XL, XXL, XXXL, ?, ☕', desc: 'Des tailles à la place des nombres, pour les éléments de roadmap et les groupes mixtes. Voir l’[estimation en tailles de T-shirt](/t-shirt-sizing).' },
            { title: 'Puissances de 2', cards: '0, 1, 2, 4, 8, 16, 32, 64, 128, ?, ☕', desc: 'Onze cartes, chacune le double de la précédente.' },
            { title: 'Le vôtre', cards: 'de 2 à 20 cartes, 4 caractères maximum chacune', desc: 'Une échelle de 1 à 5, S / M / L, ou un jeu de neuf cartes qui tient sur une seule page.' },
          ],
        },
        { p: 'Si vous voulez économiser le papier, un jeu personnalisé de neuf cartes, par exemple `1, 2, 3, 5, 8, 13, 20, ?, ☕`, donne exactement une page par personne. La signification de chaque valeur et des deux cartes spéciales est expliquée dans [Cartes de planning poker](/planning-poker-cards).' },
      ],
    },
    {
      title: 'Jouer un tour avec des cartes en papier',
      blocks: [
        {
          ol: [
            'Quelqu’un lit la story et l’équipe pose ses questions.',
            'Chacun choisit une carte et la pose **face cachée** sur la table. On ne parle pas encore de chiffres.',
            'À trois, toutes les cartes sont retournées en même temps.',
            'Les auteurs du vote le plus haut et du vote le plus bas expliquent leur raisonnement, puis l’équipe revote ou convient d’une valeur.',
            'Une personne note le résultat, car les cartes en papier ne gardent aucune trace.',
          ],
        },
        { p: 'La révélation simultanée est tout l’intérêt de la technique : elle empêche le premier chiffre prononcé d’attirer tous les autres vers lui. Le [guide étape par étape](/guide) décrit une session plus en détail.' },
      ],
    },
    {
      title: 'Quand le papier ne suffit plus',
      blocks: [
        { p: 'Le papier donne le meilleur de lui-même avec une seule équipe autour d’une seule table. Les choses se compliquent dès qu’un collègue se connecte à distance, quand personne ne veut prendre les notes, ou quand il manque une fois de plus le 8 dans le jeu. Une salle en ligne se charge pour vous de cacher les votes, de les révéler, de calculer les statistiques et de garder une trace, et elle coûte autant que le papier : rien. Vous pouvez [essayer un tour dans la démo](/demo) sans rien créer.' },
      ],
    },
  ],
  faqTitle: 'Questions fréquentes',
  faq: [
    { q: 'Le jeu à imprimer est-il gratuit ?', a: 'Oui. Il n’y a ni inscription, ni filigrane, ni limite au nombre d’impressions. Les cartes sont dessinées par votre navigateur ; rien ne nous est envoyé.' },
    { q: 'Comment obtenir les cartes en PDF ?', a: 'Cliquez sur le bouton d’impression et choisissez « Enregistrer au format PDF » (ou « Microsoft Print to PDF ») comme destination. Tous les navigateurs actuels le proposent, sur ordinateur comme sur mobile.' },
    { q: 'Quelle est la taille des cartes ?', a: 'Trois en largeur et trois en hauteur sur la page : environ 60 × 84 mm en A4 et un peu plus larges en US Letter, soit à peu près la taille d’une carte à jouer standard. La taille exacte dépend des marges de votre imprimante.' },
    { q: 'Combien de jeux me faut-il ?', a: 'Un par personne qui estime. Les observateurs et le Product Owner ne votent généralement pas : ils n’en ont donc pas besoin.' },
    { q: 'Puis-je imprimer des cartes avec mes propres valeurs ?', a: 'Oui. Choisissez « Vos propres cartes » et saisissez les valeurs séparées par des virgules : jusqu’à 20 cartes de 4 caractères maximum chacune.' },
  ],
  ctaText: 'Une partie de l’équipe est à distance aujourd’hui ? Ouvrez plutôt une salle : mêmes jeux, votes cachés, résultats conservés. Gratuit, sans inscription.',
  ctaLabel: 'Créer une salle gratuite',
  relatedTitle: 'Pour aller plus loin',
  related: [
    { href: '/planning-poker-cards', label: 'Cartes de planning poker : valeurs et jeux' },
    { href: '/fibonacci-planning-poker', label: 'Planning poker Fibonacci' },
    { href: '/t-shirt-sizing', label: 'L’estimation agile en tailles de T-shirt' },
    { href: '/guide', label: 'Animer une session de Scrum Poker, étape par étape' },
    { href: '/sprint-velocity-calculator', label: 'Calculateur de vélocité de sprint' },
  ],
  printCards: {
    deck: 'Jeu de cartes',
    decks: {
      scrum: 'Scrum (0, ½, 1 … 100)',
      fibonacci: 'Fibonacci (0, 1, 2 … 55)',
      tshirt: 'T-shirt (XS … XXL)',
      powers: 'Puissances de 2 (0, 1, 2 … 128)',
      custom: 'Vos propres cartes',
    },
    custom: 'Vos cartes',
    customHint: 'Séparées par des virgules. Jusqu’à 20 cartes de 4 caractères maximum.',
    print: 'Imprimer les cartes',
    hint: 'Neuf cartes par page. Pour obtenir un PDF, choisissez « Enregistrer au format PDF » dans la boîte de dialogue d’impression.',
    preview: 'Les cartes qui seront imprimées',
  },
};

export default fr;
