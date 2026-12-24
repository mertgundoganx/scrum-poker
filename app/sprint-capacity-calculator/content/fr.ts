import type { LandingContent } from '@/app/landingTypes';

const fr: LandingContent = {
  breadcrumb: 'Calculateur de capacité',
  title: 'Calculateur de capacité de sprint',
  subtitle: 'Saisissez la taille de l’équipe, la durée du sprint et les jours d’absence. Vous obtenez les jours-personne dont vous disposez vraiment et, si vous connaissez votre vélocité, le nombre de story points à prévoir.',
  sections: [
    {
      blocks: [
        { p: 'La **capacité** est le temps dont une équipe dispose pour le sprint qui vient : les personnes multipliées par les jours ouvrés, moins les jours d’absence, moins la part de chaque journée qui ne va jamais au travail du sprint. La vélocité vous dit ce que livre un sprint habituel ; la capacité vous dit si le prochain est habituel. Saisissez vos chiffres ci-dessous. Le calcul se fait dans votre navigateur : rien n’est enregistré ni envoyé.' },
      ],
    },
    {
      title: 'Comment utiliser le calculateur',
      blocks: [
        {
          ul: [
            'Les **membres de l’équipe** sont les personnes qui travaillent sur les éléments du sprint. Une personne à mi-temps compte pour 0,5.',
            'Les **jours ouvrés du sprint** sont 10 pour un sprint de deux semaines. Un jour férié se retire ici ou s’ajoute aux jours d’absence, pas les deux.',
            'Les **jours d’absence de l’équipe** sont les journées entières de congé, de formation ou d’autre absence, additionnées pour tout le monde. Trois personnes absentes deux jours chacune, cela fait 6.',
            'Le **facteur de focus** est la part d’une journée de travail consacrée au sprint. Laissez-le à 70 si vous ne l’avez jamais mesuré.',
            'La **vélocité et les jours-personne habituels** sont facultatifs : votre vélocité moyenne et les jours-personne disponibles des sprints dont elle est tirée. Avec les deux, le calculateur ramène la vélocité à ce sprint.',
          ],
        },
        { example: '**Exemple.** Six personnes, un sprint de dix jours ouvrés, huit jours d’absence au total : 6 × 10 − 8 = 52 jours-personne disponibles. Avec un facteur de focus de 70 %, 36,4 d’entre eux vont au travail du sprint. L’équipe termine d’ordinaire 30 points dans un sprint de 60 jours-personne ; cette fois, elle devrait donc en prévoir environ 30 × 52 ÷ 60 = 26.' },
      ],
    },
    {
      title: 'Ce que signifie le facteur de focus',
      blocks: [
        { p: 'Personne ne passe toute sa journée sur les éléments du sprint. Les réunions, les revues pour d’autres équipes, les questions de support, les incidents en production, les entretiens d’embauche, les e-mails et le temps qu’il faut à chaque fois pour se replonger dans un problème sont pris sur la même journée. Le facteur de focus, c’est ce qui reste : à 70 %, une journée de huit heures contient environ cinq heures et demie de travail de sprint.' },
        { p: 'La plupart des équipes se situent entre 60 et 80 %. En dessous de 60 %, l’activité principale de l’équipe n’est pas le sprint, et il vaut mieux le dire ouvertement. Au-dessus de 80 %, le chiffre a généralement été choisi et non mesuré : il ne laisse aucune place à un jour de maladie, à un build cassé ou à la question d’un collègue. Une équipe nouvelle, ou très sollicitée par le support, a intérêt à commencer à 60 %.' },
        { p: 'Pour mesurer le vôtre, prenez quelques sprints passés et divisez les heures réellement consacrées au sprint par les heures de présence. Les équipes qui planifient en story points peuvent se passer de cette mesure : le facteur de focus explique alors où passent les journées, et les points viennent de la vélocité.' },
      ],
    },
    {
      title: 'Le lien entre capacité et vélocité',
      blocks: [
        { p: 'Les deux répondent à des questions différentes. La [vélocité](/sprint-velocity-calculator) regarde en arrière : les points que l’équipe a terminés par sprint, en moyenne. La capacité regarde en avant : les personnes et les jours d’un sprint précis. La vélocité contient déjà vos réunions habituelles, vos interruptions habituelles et votre part habituelle d’absences, ce qui en fait la meilleure référence.' },
        { p: 'La capacité est la correction à appliquer quand un sprint sort de l’ordinaire. Si l’équipe dispose de 52 jours-personne au lieu des 60 habituels, prévoyez 52 ÷ 60 de votre vélocité. Le facteur de focus disparaît de ce rapport tant qu’il est le même dans les deux sprints ; la suggestion compare donc des jours-personne disponibles à des jours-personne disponibles. Pour aller plus loin sur l’usage conjoint des deux, lisez [Vélocité agile et capacité du sprint](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Les erreurs fréquentes',
      blocks: [
        {
          ul: [
            '**Planifier à 100 %.** Six personnes pendant dix jours ne font pas 60 jours de travail de sprint. Un plan qui a besoin de chaque heure échoue à la première interruption, et l’équipe apprend que le plan ne compte pas.',
            '**Oublier les jours fériés et les congés.** Un seul jour férié dans un sprint de deux semaines représente un dixième de la capacité. Demandez les congés avant la planification, pas quand une story s’enlise.',
            '**Prendre la capacité pour un engagement.** La capacité est la place dont vous disposez, pas la promesse de la remplir. L’engagement, c’est l’objectif du sprint ; le nombre de points est une prévision.',
            '**Compter en entier des personnes qui ne sont là qu’en partie.** Un responsable qui passe l’essentiel de la semaine en réunion, ou un spécialiste partagé entre trois équipes, compte pour 0,3 ou 0,5 personne, pas pour 1.',
            '**Attribuer un quota à chacun.** La capacité est un chiffre d’équipe. Répartie par tête, elle se transforme en objectifs individuels, et l’on cesse de s’entraider pour terminer.',
          ],
        },
      ],
    },
    {
      title: 'De la capacité au plan de sprint',
      blocks: [
        { p: 'La capacité dit combien de travail peut entrer ; elle ne dit pas ce que coûtent les stories. Cela vient de leur estimation en commun, avec des votes cachés jusqu’à ce que chacun ait choisi, pour que la taille d’une story soit le chiffre de l’équipe et non celui d’une seule personne. Prenez les stories en haut du backlog jusqu’à ce que les points atteignent ce que ce sprint peut contenir, puis arrêtez-vous. La [checklist de planification de sprint](/blog/sprint-planning-checklist) détaille la suite.' },
      ],
    },
  ],
  faqTitle: 'Questions fréquentes',
  faq: [
    { q: 'Comment calculer la capacité d’un sprint ?', a: 'Multipliez le nombre de personnes par les jours ouvrés du sprint et retirez les jours d’absence : ce sont les jours-personne disponibles. Multipliez-les par le facteur de focus pour obtenir les jours consacrés au travail du sprint.' },
    { q: 'Qu’est-ce qu’un bon facteur de focus ?', a: 'Entre 60 et 80 % pour la plupart des équipes. Commencez à 70 %, puis comparez sur quelques sprints le plan à ce qui a été terminé, et ajustez.' },
    { q: 'La capacité se mesure-t-elle en heures ou en story points ?', a: 'En temps : en jours-personne, ou en heures si vous multipliez par le nombre d’heures d’une journée. Les story points viennent de la vélocité ; la capacité indique seulement quelle part de votre vélocité habituelle attendre pour ce sprint.' },
    { q: 'Quelle est la différence entre capacité et vélocité ?', a: 'La vélocité est ce que l’équipe a terminé lors des sprints passés, en points. La capacité est le temps dont elle dispose pour le sprint à venir. Prenez la vélocité comme référence et corrigez-la avec la capacité quand le sprint est plus court ou que des personnes sont absentes.' },
    { q: 'Faut-il compter le Scrum Master et le Product Owner ?', a: 'Seulement pour la part de leur temps consacrée aux éléments du sprint. Un Scrum Master qui développe aussi la moitié de la semaine compte pour 0,5 ; un Product Owner qui ne travaille pas sur les éléments compte pour 0.' },
  ],
  ctaText: 'Vous savez combien de travail peut entrer ? Estimez les stories ensemble : des votes cachés, une seule révélation, un chiffre sur lequel toute l’équipe s’est accordée. Gratuit, sans inscription.',
  ctaLabel: 'Créer une salle gratuite',
  relatedTitle: 'Pour aller plus loin',
  related: [
    { href: '/sprint-velocity-calculator', label: 'Calculateur de vélocité de sprint' },
    { href: '/blog/agile-velocity', label: 'Vélocité agile et capacité du sprint' },
    { href: '/blog/sprint-planning-checklist', label: 'Checklist de planification de sprint' },
    { href: '/blog/story-points-vs-hours', label: 'Story points ou heures' },
    { href: '/jira-planning-poker', label: 'Planning poker pour les tickets Jira' },
  ],
  capacity: {
    people: 'Membres de l’équipe',
    days: 'Jours ouvrés du sprint',
    daysOff: 'Jours d’absence de l’équipe',
    daysOffHint: 'Congés, jours fériés et autres journées entières d’absence, additionnés pour tout le monde.',
    focus: 'Facteur de focus (%)',
    focusHint: 'La part d’une journée consacrée au travail du sprint. Entre 60 et 80 en général.',
    velocity: 'Vélocité moyenne en points (facultatif)',
    usual: 'Jours-personne d’un sprint habituel (facultatif)',
    usualHint: 'Les jours-personne disponibles des sprints dont cette vélocité est tirée.',
    empty: 'Saisissez la taille de l’équipe et les jours ouvrés pour voir votre capacité.',
    resultTitle: 'Capacité pour ce sprint',
    available: 'Disponibles',
    focused: 'Pour le travail du sprint, avec un focus de {focus}',
    personDays: { one: 'jour-personne', many: 'jours-personne', other: 'jours-personne' },
    suggested: 'Points à prévoir',
    points: { one: 'story point', many: 'story points', other: 'story points' },
    caveat: 'Un point de départ pour la planification, pas un engagement : votre vélocité, ramenée aux jours-personne de ce sprint.',
  },
};

export default fr;
