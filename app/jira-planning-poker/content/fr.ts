import type { LandingContent } from '@/app/landingTypes';

const fr: LandingContent = {
  breadcrumb: 'Planning poker pour Jira',
  title: 'Planning poker pour vos tickets Jira, sans plugin',
  subtitle: 'Exportez les tickets depuis Jira, estimez-les ensemble dans une salle gratuite et récupérez les story points en CSV. Aucune application à installer, aucun administrateur à solliciter.',
  sections: [
    {
      blocks: [
        { p: 'Jira a un champ pour les story points, mais rien qui permette à une équipe de les déterminer ensemble. La réponse habituelle est une application du Marketplace, qu’un administrateur doit installer et qui exige souvent, en plus, une licence et une revue de sécurité. Cette page montre l’autre voie : Scrum Poker Online lit le fichier que Jira exporte déjà et en produit un que Jira sait relire. Ce n’est **pas une intégration Jira**, et l’outil ne se connecte jamais à votre site Jira. C’est justement l’intérêt : rien à installer, aucun accès à accorder.' },
      ],
    },
    {
      title: 'Étape 1 : exportez les tickets depuis Jira',
      blocks: [
        { p: 'Dans Jira, ouvrez la recherche de tickets (ou le filtre de votre backlog) et limitez-la à ce que vous voulez estimer : par exemple les stories non estimées du prochain sprint. Exportez ensuite le résultat en **CSV**. Tout export contenant les colonnes **Clé de ticket** et **Résumé** (**Issue key** et **Summary** si votre Jira est en anglais) convient ; les autres colonnes sont ignorées.' },
        { p: 'Vous n’avez qu’une poignée de tickets à estimer ? Passez-vous de l’export. Copiez les cellules de clé et de résumé depuis n’importe quel tableur, ou saisissez les stories à raison d’une par ligne, par exemple `SHOP-142 Enregistrer l’adresse de livraison`.' },
      ],
    },
    {
      title: 'Étape 2 : chargez-les dans une salle',
      blocks: [
        {
          ol: [
            '[Créez une salle](/) avec votre nom. Choisissez le jeu de cartes que votre équipe utilise pour les story points, le plus souvent Scrum ou Fibonacci.',
            'Dans le panneau **Stories**, choisissez **Importer un fichier…** et sélectionnez le CSV. La salle indique combien de stories elle a trouvées et quelles colonnes elle a utilisées ; confirmez pour les ajouter à la file d’attente.',
            'Partagez le lien de la salle. Vos coéquipiers la rejoignent avec un simple nom ; personne n’a besoin de compte.',
          ],
        },
        { p: 'Le fichier est lu dans votre navigateur. Seul le texte de chaque story, c’est-à-dire la clé et le résumé, est transmis à la salle ; les descriptions, les responsables, les commentaires et toutes les autres colonnes restent sur votre ordinateur. Une file d’attente contient jusqu’à 100 stories de 140 caractères maximum chacune : les résumés plus longs sont donc tronqués.' },
      ],
    },
    {
      title: 'Étape 3 : rendez les clés de ticket cliquables',
      blocks: [
        { p: 'Ouvrez les paramètres de la salle et renseignez **Lien des tickets** avec votre adresse Jira, en mettant `{key}` à l’emplacement de la clé :' },
        { example: '`https://your-company.atlassian.net/browse/{key}`' },
        { p: 'Dès lors, chaque clé présente dans une story, comme SHOP-142, devient un lien qui ouvre le ticket dans un nouvel onglet. Chacun l’ouvre avec son propre compte Jira : la salle ne voit donc jamais ce qui se trouve derrière le lien.' },
      ],
    },
    {
      title: 'Étape 4 : estimez',
      blocks: [
        { p: 'La première story de la file d’attente devient la story en cours. Chacun choisit une carte, les cartes sont révélées en même temps, et la salle affiche la répartition, la moyenne et une valeur suggérée. Après la discussion, fixez l’**estimation finale** et passez à la suite ; la story suivante arrive d’elle-même. Les stories qui s’avèrent ne pas être prêtes peuvent être passées pour l’instant : elles retournent dans la file d’attente. Le [guide](/guide) décrit une session complète, et [trouver un consensus d’estimation](/blog/estimation-consensus) traite des tours où les cartes divergent.' },
      ],
    },
    {
      title: 'Étape 5 : reportez les story points dans Jira',
      blocks: [
        { p: 'Dans l’historique de la session, choisissez **Télécharger le CSV**. Le fichier contient une ligne par story estimée :' },
        { example: '`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`' },
        {
          ul: [
            '**Story Points** contient l’estimation finale lorsqu’il s’agit d’un nombre : la colonne correspond donc directement au champ de Jira. Pour une taille de T-shirt ou un « ? », elle reste vide et la valeur se trouve dans **Final**.',
            '**Pour quelques tickets**, le plus rapide est de saisir les nombres dans Jira à partir de cette liste.',
            '**Pour un grand nombre**, l’import CSV de Jira peut mettre à jour des tickets existants lorsque la colonne Issue key est mappée. Dans la plupart des configurations Jira, cet import est réservé aux administrateurs : envoyez-leur le fichier.',
            '**Pour garder une trace**, « Copier en Markdown » fournit un tableau à coller dans une page Confluence ou dans le ticket de planification du sprint.',
          ],
        },
      ],
    },
    {
      title: 'Ce que cette méthode ne fait pas',
      blocks: [
        {
          ul: [
            'Elle n’écrit pas dans Jira d’elle-même. La dernière étape vous revient.',
            'Elle ne lit ni les descriptions, ni les pièces jointes, ni les critères d’acceptation : le lien du ticket les ouvre dans Jira.',
            'Elle ne synchronise rien. Si le backlog change dans Jira, refaites un export.',
          ],
        },
        { p: 'Si votre équipe estime tous les jours et veut que le chiffre arrive dans le ticket à l’instant où les cartes se retournent, une application du Marketplace est plus adaptée. Si vous estimez une fois par sprint et préférez ne pas ajouter une application de plus à Jira, cette méthode demande cinq minutes et ne coûte rien.' },
        { p: 'Jira et Confluence sont des marques d’Atlassian. Scrum Poker Online est un projet indépendant, sans lien avec Atlassian et non approuvé par Atlassian.' },
      ],
    },
  ],
  faqTitle: 'Questions fréquentes',
  faq: [
    { q: 'Dois-je installer quelque chose dans Jira ?', a: 'Non. Vous exportez un CSV depuis Jira et vous l’importez dans une salle, dans votre navigateur. Rien n’est ajouté à votre site Jira et cela ne demande l’accord d’aucun administrateur.' },
    { q: 'Scrum Poker Online a-t-il accès à mon Jira ?', a: 'Non. L’outil ne se connecte jamais à Jira. Il lit le fichier que vous choisissez, dans votre navigateur, et n’envoie que les clés et les résumés des tickets à la salle où se trouve votre équipe.' },
    { q: 'De quelles colonnes l’import a-t-il besoin ?', a: 'D’une ligne d’en-tête avec « Issue key » (ou « Key ») et « Summary » (ou « Title ») ; les en-têtes d’un Jira en français, « Clé de ticket » et « Résumé », sont reconnus aussi. Les fichiers séparés par des virgules, des points-virgules ou des tabulations fonctionnent tous, de même que des cellules collées depuis un tableur.' },
    { q: 'Cela fonctionne-t-il avec Jira Data Center ou avec d’autres outils de suivi ?', a: 'Oui. Tout ce qui peut exporter un CSV avec une colonne de clé et une colonne de titre fonctionne de la même façon : Jira Cloud et Data Center, Azure DevOps, Linear, les issues GitHub en passant par un tableur, ou une simple liste.' },
    { q: 'Combien de temps les résultats sont-ils conservés ?', a: 'Une salle est supprimée une heure après le départ du dernier participant. Si l’hôte conserve la salle, ses 50 derniers résultats restent accessibles grâce au lien de propriétaire privé : le CSV peut donc être téléchargé plus tard.' },
  ],
  ctaText: 'Votre export est prêt ? Ouvrez une salle, importez le fichier et envoyez le lien à votre équipe. Gratuit, sans inscription.',
  ctaLabel: 'Créer une salle gratuite',
  relatedTitle: 'Pour aller plus loin',
  related: [
    { href: '/guide', label: 'Animer une session de Scrum Poker, étape par étape' },
    { href: '/blog/remote-sprint-planning', label: 'Planifier un sprint à distance' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist de planification de sprint' },
    { href: '/sprint-velocity-calculator', label: 'Calculateur de vélocité de sprint' },
    { href: '/blog/free-scrum-poker-tools', label: 'Outils de Scrum Poker gratuits' },
  ],
};

export default fr;
