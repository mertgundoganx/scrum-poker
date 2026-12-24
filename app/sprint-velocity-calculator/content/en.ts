import type { LandingContent } from '@/app/landingTypes';

const en: LandingContent = {
  breadcrumb: 'Velocity Calculator',
  title: 'Sprint Velocity Calculator',
  subtitle: 'Enter the story points your team finished in its last sprints. Get the average, the range, and how many sprints the rest of the backlog is likely to take.',
  sections: [
    {
      blocks: [
        { p: '**Velocity** is the number of story points a team finishes in a sprint. One sprint tells you little; the average of the last few, together with how far they spread, is the most honest planning number a scrum team has. Type yours in below. The calculation happens in your browser and nothing is saved or sent.' },
      ],
    },
    {
      title: 'How the numbers are worked out',
      blocks: [
        {
          ul: [
            '**Average velocity** is the sum of the points finished, divided by the number of sprints. Only work that met the definition of done counts; a story that is "almost there" counts in the sprint where it is finished.',
            '**Range** is your slowest and your best sprint. It is deliberately not hidden behind the average: the gap between the two is how uncertain your forecast is.',
            '**Forecast** divides the points left in the backlog by each of those three paces and rounds up to whole sprints, because a release does not ship in the middle of one.',
          ],
        },
        { example: '**Example.** A team finished 21, 18, 25 and 23 points. The average is 21.8 points per sprint, the range 18 to 25. With 120 points left, that is 6 sprints at the average pace, 5 if every sprint goes like the best one and 7 if every sprint goes like the slowest. With two-week sprints: about 12 weeks, give or take two.' },
      ],
    },
    {
      title: 'How many sprints to enter',
      blocks: [
        { p: 'Three is the minimum worth looking at, five to eight is the range most teams settle on. Fewer, and one unusual sprint decides the result; many more, and you are averaging over a team, a codebase and a way of estimating that no longer exist. The calculator uses at most the last 24 values.' },
        { p: 'Leave an unusual sprint in unless you are sure it will not happen again. The sprint where half the team was ill is part of how your team works over a year; the sprint before you changed the sprint length is not.' },
      ],
    },
    {
      title: 'Reading the forecast',
      blocks: [
        { p: 'Give stakeholders the range, not the single number. "Six sprints, most likely, and between five and seven" is a statement you can stand behind; "twelve weeks" turns into a promise the moment it is written down. The best and slowest cases here are simple bounds, every sprint like your best or like your worst, so the real outcome almost always falls between them.' },
        { p: 'A forecast is only as good as the backlog number you put in. Stories nobody has estimated yet, and the ones nobody has thought of yet, are not in it. Teams that track how much their backlog grows per sprint often find that this matters more than the spread in velocity.' },
      ],
    },
    {
      title: 'What velocity is not',
      blocks: [
        {
          ul: [
            '**Not a productivity score.** Points are a team\'s own relative scale. A team that finishes 40 is not doing twice the work of a team that finishes 20.',
            '**Not comparable between teams**, for the same reason.',
            '**Not a target.** Once velocity is a goal, estimates grow to meet it and the number stops telling you anything.',
            '**Not in hours.** If you need the difference spelled out, see [story points vs hours](/blog/story-points-vs-hours).',
          ],
        },
        { p: 'The longer treatment, including what to do when velocity swings from sprint to sprint, is in [Agile velocity explained](/blog/agile-velocity).' },
      ],
    },
    {
      title: 'Steadier velocity starts with steadier estimates',
      blocks: [
        { p: 'Much of the swing in a team\'s velocity comes from estimates made by one or two voices, or from stories that were too large to estimate at all. Estimating together, with votes hidden until everyone has chosen, evens that out: the outliers explain themselves, and stories that draw a spread of cards get split before they enter a sprint. That is what [planning poker](/blog/what-is-planning-poker) is for, and a room takes a few seconds to open.' },
      ],
    },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'How do I calculate sprint velocity?', a: 'Add up the story points of everything the team finished in a sprint. For planning, use the average of the last few sprints: total points finished divided by the number of sprints.' },
    { q: 'What is a good velocity?', a: 'There is none. Velocity depends on how a team sizes its stories, so a number means something only against the same team\'s earlier sprints. A steady velocity is more useful than a high one.' },
    { q: 'Do unfinished stories count?', a: 'No. A story counts in full in the sprint where it meets the definition of done, and not at all before that. Partial credit makes the number look smoother and the forecast worse.' },
    { q: 'Should bugs and chores be included?', a: 'Either way works as long as you are consistent. If unestimated work takes a steady share of every sprint, velocity already reflects it; just do not estimate it in some sprints and not in others.' },
    { q: 'Can I forecast a release date with this?', a: 'You get a range of sprints, and with the sprint length a range of weeks. Treat it as a forecast to revise each sprint, not as a date to commit to.' },
  ],
  ctaText: 'Estimate the next sprint together: hidden votes, one reveal, a number the whole team agreed on. Free, no sign-up.',
  ctaLabel: 'Start a free room',
  relatedTitle: 'Keep reading',
  related: [
    { href: '/blog/agile-velocity', label: 'Agile velocity explained' },
    { href: '/blog/story-points-vs-hours', label: 'Story points vs hours' },
    { href: '/blog/sprint-planning-checklist', label: 'Sprint planning checklist' },
    { href: '/fibonacci-planning-poker', label: 'Fibonacci planning poker' },
    { href: '/jira-planning-poker', label: 'Planning poker for Jira issues' },
    { href: '/sprint-capacity-calculator', label: 'Sprint capacity calculator' },
  ],
  velocity: {
    sprints: 'Points finished in your last sprints',
    sprintsHint: 'Oldest first, separated by commas or spaces. Three to eight sprints give a useful average.',
    backlog: 'Points left in the backlog (optional)',
    weeks: 'Sprint length in weeks (optional)',
    empty: 'Enter at least one sprint to see your velocity.',
    resultTitle: 'Your velocity',
    average: 'Average',
    range: 'Range',
    rangeValue: '{min} to {max}',
    perSprint: 'points per sprint',
    forecastTitle: 'Sprints to finish the backlog',
    likely: 'At your average pace',
    best: 'If every sprint goes like your best',
    worst: 'If every sprint goes like your slowest',
    sprintCount: { one: '{count} sprint', other: '{count} sprints' },
    weekCount: { one: '{count} week', other: '{count} weeks' },
    withWeeks: '{sprints} (about {weeks})',
    never: 'No end in sight: that sprint finished nothing',
    caveat: 'A forecast, not a commitment: it assumes the backlog stays as it is and the team keeps working as it has.',
  },
};

export default en;
