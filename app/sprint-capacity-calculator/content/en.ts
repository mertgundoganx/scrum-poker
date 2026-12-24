import type { LandingContent } from '@/app/landingTypes';

const en: LandingContent = {
  breadcrumb: 'Capacity Calculator',
  title: 'Sprint Capacity Calculator',
  subtitle: 'Enter your team size, the length of the sprint and the days people are away. Get the person-days you really have, and the story points to plan for if you know your velocity.',
  sections: [
    {
      blocks: [
        { p: '**Capacity** is the time a team has for the sprint ahead: the people, times the working days, less the days someone is away, less the part of every day that never goes to sprint work. Velocity tells you what a usual sprint delivers; capacity tells you whether the next one is usual. Type your numbers in below. The calculation happens in your browser and nothing is saved or sent.' },
      ],
    },
    {
      title: 'How to use the calculator',
      blocks: [
        {
          ul: [
            '**Team members** are the people who work on sprint items. Someone at half time counts as 0.5.',
            '**Working days in the sprint** are 10 for a two-week sprint. A public holiday comes off here or goes into the days off, not both.',
            '**Days off across the team** are the full days of leave, training and other absences, added up over everyone. Three people away for two days each make 6.',
            '**Focus factor** is the share of a working day that goes to sprint work. Leave it at 70 if you have never measured it.',
            '**Velocity and usual person-days** are optional: your average velocity, and the available person-days of the sprints it comes from. With both, the calculator scales the velocity to this sprint.',
          ],
        },
        { example: '**Example.** Six people, a ten-day sprint, eight days off between them: 6 × 10 − 8 = 52 person-days available. At a focus factor of 70%, 36.4 of them go to sprint work. The team usually finishes 30 points in a sprint with 60 person-days, so this time it should plan for about 30 × 52 ÷ 60 = 26 points.' },
      ],
    },
    {
      title: 'What the focus factor means',
      blocks: [
        { p: 'Nobody spends a whole working day on sprint items. Meetings, reviews for other teams, support questions, production incidents, interviews, email, and the time it takes to get back into a problem after each of them all come out of the same day. The focus factor is what is left: at 70%, an eight-hour day holds about five and a half hours of sprint work.' },
        { p: 'Most teams land between 60 and 80 percent. Below 60, something other than the sprint is the team\'s main job, and that is worth saying out loud. Above 80, the number was usually chosen and not measured: it leaves no room for a sick day, a broken build or a colleague\'s question. A new team, or one with heavy support duty, does well to start at 60.' },
        { p: 'To measure yours, take a few past sprints and divide the hours of sprint work actually done by the hours people were present. Teams that plan in story points can skip the measuring: the focus factor then explains where the days go, and the points come from velocity.' },
      ],
    },
    {
      title: 'How capacity relates to velocity',
      blocks: [
        { p: 'The two answer different questions. [Velocity](/sprint-velocity-calculator) looks back: the points the team finished per sprint, on average. Capacity looks ahead: the people and days of one specific sprint. Velocity already contains your usual meetings, your usual interruptions and your usual share of absences, which makes it the better baseline.' },
        { p: 'Capacity is the correction for a sprint that is not usual. If the team has 52 person-days and normally has 60, plan for 52 ÷ 60 of your velocity. The focus factor drops out of that ratio as long as it is the same in both sprints, so the suggestion here compares available person-days with available person-days. [Agile velocity explained](/blog/agile-velocity) has more on using the two together.' },
      ],
    },
    {
      title: 'Common mistakes',
      blocks: [
        {
          ul: [
            '**Planning at 100%.** Six people for ten days are not 60 days of sprint work. A plan that needs every hour fails at the first interruption, and the team learns that the plan does not count.',
            '**Forgetting holidays and leave.** One public holiday in a two-week sprint is a tenth of the capacity. Ask about leave before planning, not when a story stalls.',
            '**Treating capacity as a commitment.** Capacity is the room you have, not a promise to fill it. The sprint goal is the commitment; the number of points is a forecast.',
            '**Counting people who are only partly there.** A lead who sits in meetings most of the week, or a specialist shared with two other teams, is 0.3 or 0.5 of a person, not 1.',
            '**Handing each person a quota.** Capacity is a number for the team. Split per head, it turns into individual targets, and people stop helping each other finish.',
          ],
        },
      ],
    },
    {
      title: 'From capacity to a sprint plan',
      blocks: [
        { p: 'Capacity says how much fits; it does not say what the stories cost. That comes from estimating them together, with votes hidden until everyone has chosen, so that the size of a story is the team\'s number and not one person\'s. Pull stories from the top of the backlog until the points reach what this sprint holds, then stop. The [sprint planning checklist](/blog/sprint-planning-checklist) walks through the rest.' },
      ],
    },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'How do I calculate sprint capacity?', a: 'Multiply the number of people by the working days in the sprint and subtract the days anyone is away: those are the available person-days. Multiply them by the focus factor to get the days that go to sprint work.' },
    { q: 'What is a good focus factor?', a: 'Between 60 and 80 percent for most teams. Start at 70, then compare the plan with what was finished over a few sprints and adjust.' },
    { q: 'Is capacity measured in hours or in story points?', a: 'In time: person-days, or hours if you multiply by the hours in a day. Story points come from velocity; capacity only tells you how much of your usual velocity to expect this sprint.' },
    { q: 'What is the difference between capacity and velocity?', a: 'Velocity is what the team finished in past sprints, in points. Capacity is the time it has in the coming sprint. Use velocity as the baseline and capacity to adjust it when the sprint is shorter or people are away.' },
    { q: 'Do the Scrum Master and the Product Owner count?', a: 'Only with the share of their time that goes to sprint items. A Scrum Master who also develops half of the week counts as 0.5; a Product Owner who does not work on the items counts as 0.' },
  ],
  ctaText: 'Know how much fits? Estimate the stories together: hidden votes, one reveal, a number the whole team agreed on. Free, no sign-up.',
  ctaLabel: 'Start a free room',
  relatedTitle: 'Keep reading',
  related: [
    { href: '/sprint-velocity-calculator', label: 'Sprint velocity calculator' },
    { href: '/blog/agile-velocity', label: 'Agile velocity explained' },
    { href: '/blog/sprint-planning-checklist', label: 'Sprint planning checklist' },
    { href: '/blog/story-points-vs-hours', label: 'Story points vs hours' },
    { href: '/jira-planning-poker', label: 'Planning poker for Jira issues' },
  ],
  capacity: {
    people: 'Team members',
    days: 'Working days in the sprint',
    daysOff: 'Days off across the team',
    daysOffHint: 'Leave, holidays and other full days away, added up over everyone.',
    focus: 'Focus factor (%)',
    focusHint: 'The share of a day that goes to sprint work. 60 to 80 is typical.',
    velocity: 'Average velocity in points (optional)',
    usual: 'Person-days in a usual sprint (optional)',
    usualHint: 'The available person-days of the sprints that velocity comes from.',
    empty: 'Enter the team size and the working days to see your capacity.',
    resultTitle: 'Capacity for this sprint',
    available: 'Available',
    focused: 'For sprint work, at {focus} focus',
    personDays: { one: 'person-day', other: 'person-days' },
    suggested: 'Points to plan for',
    points: { one: 'story point', other: 'story points' },
    caveat: 'A starting point for planning, not a commitment: your velocity, scaled to the person-days of this sprint.',
  },
};

export default en;
