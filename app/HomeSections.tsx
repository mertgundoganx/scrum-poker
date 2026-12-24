import Link from 'next/link';
import { getDictionary } from '@/lib/dictionaries';
import { localizedPath } from '@/lib/localePath';
import { fill } from '@/lib/i18n';
import type { Locale } from '@/lib/translations';
import { CardFan, StepCard, accentBand, iconTile, linkCard, secondaryButton } from './surfaces';
import { CreateLink } from './CreateLink';
import { FAQ_KEYS } from './homeFaq';
import { IconArrowRight, IconChart, IconChat, IconCrown, IconEye, IconLayers, IconList, IconQr, IconTimer } from './icons';

/** Text links on the page: ink, with a red underline. */
const TEXT_LINK = 'font-medium text-slate-800 underline decoration-accent-500/60 underline-offset-[3px] transition-colors hover:text-accent-700 dark:text-slate-100 dark:hover:text-accent-400';

/** One page-wide column, the header's and footer's too. */
const CONTAINER = 'mx-auto w-full max-w-6xl px-4';

// Chinese has no spaces: a heading breaks only where its text allows one (zh heroTitle has
// a zero-width space), not inside a word; a part too long for the line still wraps.
const HEADING_WRAP = 'break-keep wrap-anywhere';
const H2 = 'text-2xl sm:text-[2rem] sm:leading-tight font-bold tracking-[-0.02em] text-slate-900 dark:text-white';

function SectionHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <h2 className={`${H2} text-balance ${HEADING_WRAP}`}>{title}</h2>
      {lead && <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">{lead}</p>}
    </div>
  );
}

/**
 * The home page below its form: how it works, the features, what planning poker is, the FAQ,
 * further reading, the maker's projects and the closing call to action. Rendered on the
 * server, so none of it is code or dictionary the browser has to load.
 */
export function HomeSections({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  const HOW_STEPS = [
    { num: '1', title: t.howStep1Title, desc: t.howStep1Desc },
    { num: '2', title: t.howStep2Title, desc: t.howStep2Desc },
    { num: '3', title: t.howStep3Title, desc: t.howStep3Desc },
  ];

  // Same maker, and they run this site: Shipwick deploys it, ReliableUptime watches it.
  const PROJECTS = [
    { name: 'Shipwick', site: 'shipwick.com', href: 'https://shipwick.com/', logo: '/brands/shipwick.svg', desc: t.homeProjectsShipwickDesc },
    { name: 'ReliableUptime', site: 'reliableuptime.com', href: 'https://reliableuptime.com/', logo: '/brands/reliableuptime.svg', desc: t.homeProjectsUptimeDesc },
  ];

  const FEATURE_GRID = [
    { Icon: IconLayers, title: t.homeFeatDecksTitle, desc: t.homeFeatDecksDesc },
    { Icon: IconEye, title: t.homeFeatRevealTitle, desc: t.homeFeatRevealDesc },
    { Icon: IconChart, title: t.homeFeatStatsTitle, desc: t.homeFeatStatsDesc },
    { Icon: IconChat, title: t.homeFeatChatTitle, desc: t.homeFeatChatDesc },
    { Icon: IconList, title: t.homeFeatQueueTitle, desc: t.homeFeatQueueDesc },
    { Icon: IconTimer, title: t.homeFeatTimerTitle, desc: t.homeFeatTimerDesc },
    { Icon: IconCrown, title: t.homeFeatSpectatorTitle, desc: t.homeFeatSpectatorDesc },
    { Icon: IconQr, title: t.homeFeatInviteTitle, desc: t.homeFeatInviteDesc },
  ];

  const FAQ_ITEMS = FAQ_KEYS.map(n => ({ q: t[`homeFaq${n}Q`], a: t[`homeFaq${n}A`] }));

  const LEARN_LINKS = [
    { href: localizedPath(locale, '/guide'), title: t.homeLinkGuideTitle, desc: t.homeLinkGuideDesc },
    { href: localizedPath(locale, '/fibonacci-planning-poker'), title: t.homeLinkFibTitle, desc: t.homeLinkFibDesc },
    { href: localizedPath(locale, '/t-shirt-sizing'), title: t.homeLinkTshirtTitle, desc: t.homeLinkTshirtDesc },
    { href: localizedPath(locale, '/planning-poker-cards'), title: t.homeLinkCardsTitle, desc: t.homeLinkCardsDesc },
    { href: localizedPath(locale, '/printable-planning-poker-cards'), title: t.homeLinkPrintTitle, desc: t.homeLinkPrintDesc },
    { href: localizedPath(locale, '/sprint-velocity-calculator'), title: t.homeLinkVelocityTitle, desc: t.homeLinkVelocityDesc },
    { href: localizedPath(locale, '/sprint-capacity-calculator'), title: t.homeLinkCapacityTitle, desc: t.homeLinkCapacityDesc },
    { href: localizedPath(locale, '/jira-planning-poker'), title: t.homeLinkJiraTitle, desc: t.homeLinkJiraDesc },
    { href: localizedPath(locale, '/blog'), title: t.homeLinkBlogTitle, desc: t.homeLinkBlogDesc },
    { href: localizedPath(locale, '/demo'), title: t.homeLinkDemoTitle, desc: t.homeLinkDemoDesc },
  ];

  return (
    <>
      {/* ── How It Works: three steps, each numbered on a small card, joined by a dashed line ── */}
      <section className="section-band py-16 sm:py-20">
        <div className={CONTAINER}>
          <SectionHeading title={t.howTitle} lead={t.howLead} />
          <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            {HOW_STEPS.map(({ num, title, desc }, i) => (
              <li key={num} className="relative">
                {i < HOW_STEPS.length - 1 && (
                  <span aria-hidden="true" className="absolute start-16 end-2 top-7 hidden border-t border-dashed border-slate-300 sm:block dark:border-slate-700" />
                )}
                <StepCard n={num} picked={i === HOW_STEPS.length - 1} />
                <h3 className="mt-5 text-lg font-semibold tracking-[-0.01em] text-balance text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Feature grid: a card per feature ── */}
      <section className="py-16 sm:py-20">
        <div className={CONTAINER}>
          <SectionHeading title={t.homeFeatTitle} lead={t.homeFeatLead} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURE_GRID.map(({ Icon, title, desc }) => (
              <div key={title} className={`rounded-xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900`}>
                <span aria-hidden="true" className={`${iconTile} mb-4 h-10 w-10`}><Icon size={20} /></span>
                <h3 className="text-base font-semibold leading-snug text-balance text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── What is Planning Poker? ── */}
      <section className="section-band py-16 sm:py-20">
        <div className={`${CONTAINER} grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14`}>
          <h2 className={`${H2} text-balance ${HEADING_WRAP}`}>{t.homeWhatTitle}</h2>
          <div className="max-w-2xl space-y-5 text-base leading-7 text-slate-600 dark:text-slate-300">
            <p className="border-s-2 border-accent-500 ps-5 text-lg leading-8 text-slate-800 dark:border-accent-400 dark:text-slate-100">{t.homeWhatP1}</p>
            <p>{t.homeWhatP2}</p>
            <p>{t.homeWhatP3}</p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-16 sm:py-20">
        <div className={CONTAINER}>
          <SectionHeading title={t.homeFaqTitle} lead={t.homeFaqLead} />
          {/* Rows of two; an odd last card takes the whole row instead of leaving a hole. */}
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {FAQ_ITEMS.map(item => (
              <div key={item.q} className="glass rounded-xl p-6 lg:last:odd:col-span-2">
                <h3 className="text-base font-semibold text-balance text-slate-900 dark:text-white">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Learn more ── */}
      <section className="section-band py-16 sm:py-20">
        <div className={CONTAINER}>
          <SectionHeading title={t.homeLearnTitle} lead={t.homeLearnLead} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LEARN_LINKS.map(l => (
              <Link
                key={l.href}
                href={l.href}
                className={`group flex flex-col p-5 ${linkCard} dark:bg-slate-800/50!`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-base font-semibold text-slate-900 transition-colors group-hover:text-accent-700 dark:text-white dark:group-hover:text-accent-400">{l.title}</span>
                  <IconArrowRight size={18} className="shrink-0 text-slate-400 transition-all group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-accent-600 rtl:rotate-180 dark:text-slate-500 dark:group-hover:text-accent-400" />
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-slate-600 dark:text-slate-400">{l.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── The maker's other projects: they deploy and watch this site ── */}
      <section aria-labelledby="home-projects" className="pt-16 sm:pt-20">
        <div className={CONTAINER}>
          <div className="mx-auto max-w-4xl">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="home-projects" className={`text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white text-balance ${HEADING_WRAP}`}>{t.homeProjectsTitle}</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400 text-balance">{t.homeProjectsText}</p>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {PROJECTS.map(p => (
                <li key={p.name} className={`flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900`}>
                  {/* The name is right beside it, so the logo is decoration (empty alt). */}
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG, nothing for next/image to do */}
                  <img src={p.logo} alt="" width={44} height={44} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white">{p.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.desc}</p>
                    <a href={p.href} target="_blank" rel="noopener" className={`mt-3 inline-flex items-center gap-1 text-sm ${TEXT_LINK}`}>
                      {fill(t.homeProjectsVisit, { site: p.site })}
                      <IconArrowRight size={14} className="shrink-0 rtl:rotate-180" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Closing CTA: 100% free ── */}
      <section className={`${CONTAINER} py-16 sm:py-20`}>
        <div className={`rounded-xl px-5 py-12 text-center sm:px-12 sm:py-16 ${accentBand}`}>
          <CardFan className="mb-7 scale-125" />
          <h2 className={`${H2} text-balance ${HEADING_WRAP}`}>{t.proCtaTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">{t.proCtaDesc}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <CreateLink className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-semibold text-balance text-white sm:w-auto sm:px-6">
              {t.demoCtaBtn}
              <IconArrowRight size={18} className="rtl:rotate-180" />
            </CreateLink>
            <Link
              href={localizedPath(locale, '/pricing')}
              className={`${secondaryButton} w-full px-5 py-3 text-base text-balance sm:w-auto sm:px-6`}
            >
              {t.proCtaBtn}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
