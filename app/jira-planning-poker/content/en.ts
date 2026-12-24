import type { LandingContent } from '@/app/landingTypes';

const en: LandingContent = {
  breadcrumb: 'Planning Poker for Jira',
  title: 'Planning Poker for Jira Issues, Without a Plugin',
  subtitle: 'Export the issues from Jira, estimate them together in a free room, and take the story points back as a CSV. No app to install, no admin to ask.',
  sections: [
    {
      blocks: [
        { p: 'Jira has a field for story points but no way for a team to arrive at them together. The usual answer is a Marketplace app, which needs an administrator to install it and often a licence and a security review as well. This page shows the other route: Scrum Poker Online reads the file Jira already exports and writes one Jira can read back. It is **not a Jira integration**, and it never connects to your Jira site. That is the point: nothing to install, and no access to grant.' },
      ],
    },
    {
      title: 'Step 1: export the issues from Jira',
      blocks: [
        { p: 'In Jira, open the issue search (or your backlog\'s filter) and narrow it to what you want to estimate: for example the unestimated stories of the next sprint. Then export the result as **CSV**. Any export that contains the columns **Issue key** and **Summary** works; extra columns are ignored.' },
        { p: 'Estimating a handful of issues? Skip the export. Copy the key and summary cells from any spreadsheet, or type the stories one per line, such as `SHOP-142 Save the delivery address`.' },
      ],
    },
    {
      title: 'Step 2: load them into a room',
      blocks: [
        {
          ol: [
            '[Create a room](/) with your name. Pick the deck your team uses for story points, usually Scrum or Fibonacci.',
            'In the **Stories** panel choose **Import file…** and select the CSV. The room shows how many stories it found and which columns it used; confirm to add them to the queue.',
            'Share the room link. Teammates join with a name; nobody needs an account.',
          ],
        },
        { p: 'The file is read in your browser. Only the text of each story, the key and the summary, goes to the room; descriptions, assignees, comments and every other column stay on your computer. A queue holds up to 100 stories of up to 140 characters each, so longer summaries are cut.' },
      ],
    },
    {
      title: 'Step 3: make the issue keys clickable',
      blocks: [
        { p: 'Open the room settings and fill in **Issue link** with your Jira address and `{key}` where the key goes:' },
        { example: '`https://your-company.atlassian.net/browse/{key}`' },
        { p: 'From then on every key in a story, such as SHOP-142, is a link that opens the issue in a new tab. Each person opens it with their own Jira login, so the room never sees what is behind the link.' },
      ],
    },
    {
      title: 'Step 4: estimate',
      blocks: [
        { p: 'The first story in the queue becomes the current one. Everyone picks a card, the cards are revealed together, and the room shows the spread, the average and a suggested value. After the discussion, set the **final estimate** and move on; the next story comes up by itself. Stories that turn out not to be ready can be skipped and return to the queue. The [guide](/guide) walks through a full session, and [reaching consensus](/blog/estimation-consensus) covers the rounds where the cards disagree.' },
      ],
    },
    {
      title: 'Step 5: take the story points back to Jira',
      blocks: [
        { p: 'In the session history choose **Download CSV**. The file has one row per estimated story:' },
        { example: '`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`' },
        {
          ul: [
            '**Story Points** holds the final estimate when it is a number, so it maps straight onto Jira\'s field. For a t-shirt size or a "?" it is left empty and the value is in **Final**.',
            '**For a few issues**, typing the numbers into Jira from this list is the fastest way.',
            '**For many**, Jira\'s CSV import can update existing issues when the Issue key column is mapped. In most Jira setups that import is reserved for administrators, so send them the file.',
            '**For the record**, "Copy as Markdown" gives a table to paste into a Confluence page or the sprint\'s planning ticket.',
          ],
        },
      ],
    },
    {
      title: 'What this route does not do',
      blocks: [
        {
          ul: [
            'It does not write to Jira by itself. The last step is yours.',
            'It does not read descriptions, attachments or acceptance criteria: the issue link opens those in Jira.',
            'It does not sync. If the backlog changes in Jira, export again.',
          ],
        },
        { p: 'If your team estimates daily and wants the number to land in the issue the moment the cards flip, a Marketplace app is the better fit. If you estimate once a sprint and would rather not add another app to Jira, this is five minutes of work and costs nothing.' },
        { p: 'Jira and Confluence are trademarks of Atlassian. Scrum Poker Online is an independent project and is not affiliated with or endorsed by Atlassian.' },
      ],
    },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Do I need to install anything in Jira?', a: 'No. You export a CSV from Jira and import it into a room in your browser. Nothing is added to your Jira site and no administrator approval is needed for that.' },
    { q: 'Does Scrum Poker Online get access to my Jira?', a: 'No. It never connects to Jira. It reads the file you choose, in your browser, and sends only the issue keys and summaries to the room your team is in.' },
    { q: 'Which columns does the import need?', a: 'A header row with "Issue key" (or "Key") and "Summary" (or "Title"). Comma, semicolon and tab-separated files all work, as do cells pasted from a spreadsheet.' },
    { q: 'Does it work with Jira Data Center, or with other trackers?', a: 'Yes. Anything that can export a CSV with a key and a title column works the same way: Jira Cloud and Data Center, Azure DevOps, Linear, GitHub issues through a spreadsheet, or a plain list.' },
    { q: 'How long are the results kept?', a: 'A room is deleted an hour after everyone has left. If the host keeps the room, its last 50 results stay available through the private owner link, so the CSV can be downloaded later.' },
  ],
  ctaText: 'Have the export ready? Open a room, import the file and send the link to your team. Free, no sign-up.',
  ctaLabel: 'Start a free room',
  relatedTitle: 'Keep reading',
  related: [
    { href: '/guide', label: 'How to run a Scrum Poker session, step by step' },
    { href: '/blog/remote-sprint-planning', label: 'Remote sprint planning' },
    { href: '/blog/sprint-planning-checklist', label: 'Sprint planning checklist' },
    { href: '/sprint-velocity-calculator', label: 'Sprint velocity calculator' },
    { href: '/blog/free-scrum-poker-tools', label: 'Free Scrum Poker tools compared' },
  ],
};

export default en;
