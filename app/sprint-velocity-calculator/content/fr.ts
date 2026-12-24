import type { LandingContent } from '@/app/landingTypes';

const fr: LandingContent = {
  breadcrumb: 'Calculateur de vélocité',
  title: 'Calculateur de vélocité de sprint',
  subtitle: 'Saisissez les story points que votre équipe a terminés lors de ses derniers sprints. Vous obtenez la moyenne, la fourchette et le nombre de sprints que le reste du backlog devrait demander.',
  sections: [
    {
      blocks: [
        { p: 'La **vélocité** est le nombre de story points qu’une équipe termine en un sprint. Un seul sprint n’apprend pas grand-chose ; la moyenne des derniers, accompagnée de leur dispersion, est le chiffre de planification le plus honnête dont dispose une équipe Scrum. Saisissez les vôtres ci-dessous. Le calcul se fait dans votre navigateur : rien n’est enregistré ni envoyé.' },
      ],
    },
    {
      title: 'Comment les chiffres sont calculés',
      blocks: [
        {
          ul: [
            'La **vélocité moyenne** est la somme des points terminés, divisée par le nombre de sprints. Seul compte le travail qui respecte la Definition of Done ; une story « presque finie » compte dans le sprint où elle est terminée.',
            'La **fourchette** va de votre sprint le plus lent à votre meilleur sprint. Elle n’est volontairement pas cachée derrière la moyenne : l’écart entre les deux mesure l’incertitude de votre prévision.',
            'La **prévision** divise les points restants dans le backlog par chacun de ces trois rythmes et arrondit au sprint entier supérieur, car une release ne sort pas au milieu d’un sprint.',
          ],
        },
        { example: '**Exemple.** Une équipe a terminé 21, 18, 25 et 23 points. La moyenne est de 21,8 points par sprint, la fourchette va de 18 à 25. Avec 120 points restants, cela donne 6 sprints au rythme moyen, 5 si chaque sprint se passe comme le meilleur et 7 si chaque sprint se passe comme le plus lent. Avec des sprints de deux semaines : environ 12 semaines, à deux semaines près.' },
      ],
    },
    {
      title: 'Combien de sprints saisir',
      blocks: [
        { p: 'Trois est le minimum qui vaille la peine d’être regardé, et la plupart des équipes s’arrêtent entre cinq et huit. Avec moins, un seul sprint inhabituel décide du résultat ; avec beaucoup plus, vous faites la moyenne d’une équipe, d’une base de code et d’une façon d’estimer qui n’existent plus. Le calculateur prend en compte au maximum les 24 dernières valeurs.' },
        { p: 'Conservez un sprint inhabituel, sauf si vous êtes sûr qu’il ne se reproduira pas. Le sprint où la moitié de l’équipe était malade fait partie du fonctionnement de votre équipe sur une année ; le sprint qui a précédé un changement de durée des sprints, non.' },
      ],
    },
    {
      title: 'Lire la prévision',
      blocks: [
        { p: 'Donnez aux parties prenantes la fourchette, pas le chiffre seul. « Six sprints, très probablement, et entre cinq et sept » est une affirmation que vous pouvez assumer ; « douze semaines » devient une promesse dès que c’est écrit quelque part. Le meilleur cas et le cas le plus lent sont ici de simples bornes (tous les sprints comme votre meilleur, ou tous comme votre pire), si bien que le résultat réel se situe presque toujours entre les deux.' },
        { p: 'Une prévision ne vaut que ce que vaut le chiffre de backlog que vous saisissez. Les stories que personne n’a encore estimées, et celles auxquelles personne n’a encore pensé, n’y figurent pas. Les équipes qui suivent la croissance de leur backlog à chaque sprint constatent souvent que cela pèse davantage que la dispersion de la vélocité.' },
      ],
    },
    {
      title: 'Ce que la vélocité n’est pas',
      blocks: [
        {
          ul: [
            '**Pas une note de productivité.** Les points sont l’échelle relative propre à une équipe. Une équipe qui en termine 40 n’abat pas deux fois plus de travail qu’une équipe qui en termine 20.',
            '**Pas comparable d’une équipe à l’autre**, pour la même raison.',
            '**Pas un objectif.** Dès que la vélocité devient une cible, les estimations gonflent pour l’atteindre et le chiffre ne vous apprend plus rien.',
            '**Pas des heures.** Si vous avez besoin que la différence soit expliquée noir sur blanc, lisez [story points ou heures](/blog/story-points-vs-hours).',
          ],
        },
        { p: 'Pour aller plus loin, y compris sur ce qu’il faut faire quand la vélocité varie fortement d’un sprint à l’autre, lisez [Vélocité agile et capacité du sprint](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Une vélocité plus stable commence par des estimations plus stables',
      blocks: [
        { p: 'Une bonne part des variations de la vélocité d’une équipe vient d’estimations portées par une ou deux voix, ou de stories trop grosses pour être estimées. Estimer ensemble, avec des votes cachés jusqu’à ce que chacun ait choisi, lisse ces écarts : les votes extrêmes s’expliquent, et les stories qui dispersent les cartes sont découpées avant d’entrer dans un sprint. C’est à cela que sert le [planning poker](/blog/what-is-planning-poker), et une salle s’ouvre en quelques secondes.' },
      ],
    },
  ],
  faqTitle: 'Questions fréquentes',
  faq: [
    { q: 'Comment calculer la vélocité d’un sprint ?', a: 'Additionnez les story points de tout ce que l’équipe a terminé pendant le sprint. Pour planifier, utilisez la moyenne des derniers sprints : le total des points terminés divisé par le nombre de sprints.' },
    { q: 'Qu’est-ce qu’une bonne vélocité ?', a: 'Il n’y en a pas. La vélocité dépend de la façon dont une équipe dimensionne ses stories : un chiffre n’a de sens que comparé aux sprints précédents de la même équipe. Une vélocité stable est plus utile qu’une vélocité élevée.' },
    { q: 'Les stories non terminées comptent-elles ?', a: 'Non. Une story compte en entier dans le sprint où elle respecte la Definition of Done, et pas du tout avant. Compter des points partiels rend le chiffre plus lisse et la prévision moins bonne.' },
    { q: 'Faut-il inclure les bugs et les tâches techniques ?', a: 'Les deux approches fonctionnent, à condition d’être cohérent. Si le travail non estimé occupe une part stable de chaque sprint, la vélocité en tient déjà compte ; évitez simplement de l’estimer dans certains sprints et pas dans d’autres.' },
    { q: 'Puis-je prévoir une date de release avec cet outil ?', a: 'Vous obtenez une fourchette en sprints et, avec la durée du sprint, une fourchette en semaines. Considérez-la comme une prévision à revoir à chaque sprint, pas comme une date sur laquelle vous engager.' },
  ],
  ctaText: 'Estimez le prochain sprint ensemble : des votes cachés, une seule révélation, un chiffre sur lequel toute l’équipe s’est accordée. Gratuit, sans inscription.',
  ctaLabel: 'Créer une salle gratuite',
  relatedTitle: 'Pour aller plus loin',
  related: [
    { href: '/blog/agile-velocity', label: 'Vélocité agile et capacité du sprint' },
    { href: '/blog/story-points-vs-hours', label: 'Story points ou heures' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist de planification de sprint' },
    { href: '/fibonacci-planning-poker', label: 'Planning poker Fibonacci' },
    { href: '/jira-planning-poker', label: 'Planning poker pour les tickets Jira' },
    { href: '/sprint-capacity-calculator', label: 'Calculateur de capacité de sprint' },
  ],
  velocity: {
    sprints: 'Points terminés lors de vos derniers sprints',
    sprintsHint: 'Du plus ancien au plus récent, séparés par des virgules ou des espaces. Trois à huit sprints donnent une moyenne utile.',
    backlog: 'Points restants dans le backlog (facultatif)',
    weeks: 'Durée du sprint en semaines (facultatif)',
    empty: 'Saisissez au moins un sprint pour voir votre vélocité.',
    resultTitle: 'Votre vélocité',
    average: 'Moyenne',
    range: 'Fourchette',
    rangeValue: '{min} à {max}',
    perSprint: 'points par sprint',
    forecastTitle: 'Sprints nécessaires pour terminer le backlog',
    likely: 'À votre rythme moyen',
    best: 'Si chaque sprint se passe comme votre meilleur',
    worst: 'Si chaque sprint se passe comme votre plus lent',
    sprintCount: { one: '{count} sprint', many: '{count} sprints', other: '{count} sprints' },
    weekCount: { one: '{count} semaine', many: '{count} semaines', other: '{count} semaines' },
    withWeeks: '{sprints} (environ {weeks})',
    never: 'Pas de fin en vue : rien n’a été terminé pendant ce sprint',
    caveat: 'Une prévision, pas un engagement : elle suppose que le backlog reste tel quel et que l’équipe continue de travailler comme jusqu’ici.',
  },
};

export default fr;
