import type { LandingContent } from '@/app/landingTypes';

const zh: LandingContent = {
  breadcrumb: 'Jira 计划扑克',
  title: '为 Jira 工单做计划扑克，无需插件',
  subtitle: '从 Jira 导出工单，在免费房间里一起估算，再把故事点以 CSV 的形式带回去。不用安装应用，也不用找管理员。',
  sections: [
    {
      blocks: [
        { p: 'Jira 有故事点字段，却没有办法让团队一起得出这个数字。常见的做法是装一个 Marketplace 应用，这需要管理员来安装，往往还要购买许可并通过安全审查。本页介绍的是另一条路：Scrum Poker Online 读取 Jira 本来就能导出的文件，再写出一个 Jira 能读回去的文件。它**不是 Jira 集成**，也从不连接你的 Jira 站点。这正是它的意义所在：什么都不用安装，也不用授予任何访问权限。' },
      ],
    },
    {
      title: '第 1 步：从 Jira 导出工单',
      blocks: [
        { p: '在 Jira 中打开工单搜索（或待办列表的筛选器；视 Jira 版本而定，中文界面把 issue 称为“事务”“问题”或“工作项”，本页统称工单），把范围缩小到你想估算的内容：比如下一个冲刺中尚未估算的故事。然后把结果导出为 **CSV**。只要导出文件包含 **Issue key** 和 **Summary** 两列就可以；多余的列会被忽略。' },
        { p: '只估算几个工单？那就不必导出。从任意电子表格中复制编号和摘要单元格，或者直接输入故事，每行一个，例如 `SHOP-142 保存收货地址`。' },
      ],
    },
    {
      title: '第 2 步：把工单载入房间',
      blocks: [
        {
          ol: [
            '输入你的名字，[创建房间](/)。选择团队估算故事点时用的牌组，通常是 Scrum 或斐波那契。',
            '在**故事队列**面板中选择**导入文件…**，然后选中这个 CSV。房间会显示找到了多少个故事、用了哪些列；确认后即可把它们加入队列。',
            '分享房间链接。队友输入名字就能加入，谁都不需要账号。',
          ],
        },
        { p: '文件在你的浏览器中读取。发送到房间的只有每个故事的文字，也就是编号和摘要；描述、经办人、评论和其他所有列都留在你的电脑上。一个队列最多容纳 100 个故事，每个最多 140 个字符，因此较长的摘要会被截断。' },
      ],
    },
    {
      title: '第 3 步：让工单编号可以点击',
      blocks: [
        { p: '打开房间设置，在**工单链接**中填入你的 Jira 地址，并在工单编号的位置写上 `{key}`：' },
        { example: '`https://your-company.atlassian.net/browse/{key}`' },
        { p: '此后，故事中的每个编号（例如 SHOP-142）都会变成链接，点击后在新标签页中打开对应的工单。每个人都用自己的 Jira 账号打开，所以房间永远看不到链接背后的内容。' },
      ],
    },
    {
      title: '第 4 步：估算',
      blocks: [
        { p: '队列中的第一个故事会成为当前故事。每个人选一张卡牌，所有卡牌一起揭晓，房间会显示投票分布、平均值和建议估算。讨论之后，设定**最终估算**并继续；下一个故事会自动出现。如果发现某个故事还没准备好，可以先跳过，它会回到队列中。[指南](/guide)完整演示了一次会议，[达成估算共识](/blog/estimation-consensus)则讲解了出牌不一致的那些轮次该怎么处理。' },
      ],
    },
    {
      title: '第 5 步：把故事点带回 Jira',
      blocks: [
        { p: '在历史记录中选择**下载 CSV**。文件中每个已估算的故事占一行：' },
        { example: '`Issue key`, `Summary`, `Story Points`, `Final`, `Average`, `Median`, `Votes`' },
        {
          ul: [
            '**Story Points** 列在最终估算为数字时填入该数字，因此可以直接对应 Jira 的字段。如果是 T 恤尺码或“?”，这一列留空，数值在 **Final** 中。',
            '**工单不多时**，对照这份列表把数字手动填进 Jira 是最快的办法。',
            '**工单很多时**，只要映射了 Issue key 列，Jira 的 CSV 导入就可以更新已有的工单。在大多数 Jira 配置中，这种导入只有管理员才能使用，所以把文件发给他们就行。',
            '**需要留档时**，“复制为 Markdown”会生成一张表格，可以粘贴到 Confluence 页面或本次冲刺的规划工单里。',
          ],
        },
      ],
    },
    {
      title: '这条路做不到什么',
      blocks: [
        {
          ul: [
            '它不会自行写入 Jira。最后一步要由你来完成。',
            '它不读取描述、附件或验收标准：这些内容可以通过工单链接在 Jira 中打开。',
            '它不做同步。如果 Jira 中的待办列表有变化，请重新导出。',
          ],
        },
        { p: '如果你的团队每天都在估算，并且希望卡牌翻开的那一刻数字就写进工单，那么 Marketplace 应用更合适。如果你们每个冲刺只估算一次，又不想再给 Jira 多装一个应用，这条路只需五分钟，而且不花一分钱。' },
        { p: 'Jira 和 Confluence 是 Atlassian 的商标。Scrum Poker Online 是一个独立项目，与 Atlassian 没有关联，也未获得其认可。' },
      ],
    },
  ],
  faqTitle: '常见问题',
  faq: [
    { q: '需要在 Jira 中安装什么吗？', a: '不需要。你从 Jira 导出一个 CSV，然后在浏览器中把它导入房间。你的 Jira 站点不会增加任何东西，这个过程也不需要管理员批准。' },
    { q: 'Scrum Poker Online 会获得我的 Jira 访问权限吗？', a: '不会。它从不连接 Jira。它在你的浏览器中读取你选择的文件，并且只把工单编号和摘要发送到你的团队所在的房间。' },
    { q: '导入需要哪些列？', a: '需要一个标题行，其中包含“Issue key”（或“Key”）和“Summary”（或“Title”）。以逗号、分号或制表符分隔的文件都可以，从电子表格中粘贴的单元格也可以。' },
    { q: '它支持 Jira Data Center 或其他跟踪工具吗？', a: '支持。任何能导出带有编号列和标题列的 CSV 的工具，用法都一样：Jira Cloud 和 Data Center、Azure DevOps、Linear、通过电子表格中转的 GitHub issues，或者一份普通的列表。' },
    { q: '结果会保留多久？', a: '所有人离开一小时后，房间会被删除。如果主持人保存了房间，最近 50 条结果可以通过私密的所有者链接继续访问，因此 CSV 可以以后再下载。' },
  ],
  ctaText: '导出文件准备好了吗？开一个房间，导入文件，把链接发给你的团队。免费，无需注册。',
  ctaLabel: '创建免费房间',
  relatedTitle: '继续阅读',
  related: [
    { href: '/guide', label: '如何一步步开展 Scrum Poker 会议' },
    { href: '/blog/remote-sprint-planning', label: '如何远程进行冲刺规划' },
    { href: '/blog/sprint-planning-checklist', label: '冲刺规划检查清单' },
    { href: '/sprint-velocity-calculator', label: '冲刺速度计算器' },
    { href: '/blog/free-scrum-poker-tools', label: '最好的免费 Scrum Poker 工具' },
  ],
};

export default zh;
