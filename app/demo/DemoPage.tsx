import type { Metadata } from 'next';
import { SiteHeader } from '@/app/SiteHeader';
import { SiteFooter } from '@/app/SiteFooter';
import { parseInline } from '@/app/InlineMarkup';
import { CtaBlock, PageMain, pageLead, pageTitle, pageTrail } from '@/app/ContentPage';
import { loadContent, type ContentLoaders } from '@/lib/content';
import { getDictionary } from '@/lib/dictionaries';
import { localizedPath } from '@/lib/localePath';
import { getMeta } from '@/lib/meta';
import { pageMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/translations';
import { IconChart, IconEye, IconZap, type IconProps } from '@/app/icons';
import { iconTile } from '@/app/surfaces';
import { ROOM_TEXT } from '@/app/(en)/room/[id]/roomText';
import { DemoRound } from './DemoRound';
import type { DemoContent } from './content/types';

const content: ContentLoaders<DemoContent> = {
  en: () => import('./content/en'),
  tr: () => import('./content/tr'),
  de: () => import('./content/de'),
  fr: () => import('./content/fr'),
  it: () => import('./content/it'),
  ar: () => import('./content/ar'),
  zh: () => import('./content/zh'),
};

/** Closed padlock (not in the shared set). */
function IconLock({ size = 16, strokeWidth = 2, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <rect width="18" height="11" x="3" y="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function demoMetadata(locale: Locale): Metadata {
  return pageMetadata({ locale, path: '/demo', ...getMeta(locale).pages.demo });
}

/** /demo: a round to play against simulated teammates, and what its result means. */
export async function DemoPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const c = await loadContent(content, locale);
  // Named the way the footer links to it.
  const trail = pageTrail(t, locale, { name: t.demoLink, href: localizedPath(locale, '/demo') });

  const features = [
    { Icon: IconLock, title: t.demoFeat1Title, desc: t.demoFeat1Desc },
    { Icon: IconZap, title: t.demoFeat2Title, desc: t.demoFeat2Desc },
    { Icon: IconChart, title: t.demoFeat3Title, desc: t.demoFeat3Desc },
  ];

  return (
    <>
      <SiteHeader />
      <PageMain trail={trail}>
        <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="eyebrow mb-4 flex items-center justify-center gap-2">
              <IconEye size={14} /> {t.demoLivePreview}
            </p>
            <h1 className={pageTitle}>{t.demoTitle}</h1>
            <p className={pageLead}>{t.demoSubtitle}</p>
          </div>

          <DemoRound labels={{
            roomName: t.demoRoomName, badge: t.demoBadge, story: (ROOM_TEXT[locale] ?? ROOM_TEXT.en).story, stories: [t.previewStory, t.demoStory2], you: t.you,
            pick: t.demoPick, revealHint: t.demoRevealHint, againHint: t.demoAgainHint, voteFor: t.voteFor, voteLabel: t.voteLabel,
            reveal: t.revealVotes, newRound: t.newRound, consensus: t.consensus, suggested: t.suggestedLabel,
            avg: t.statAvg, median: t.statMedian, min: t.statMin, max: t.statMax, distribution: t.voteDistribution,
            cta: t.demoCtaBtn, ctaHref: localizedPath(locale, '/'),
          }} />

          {/* What the sample result means */}
          <section aria-labelledby="demo-reading" className="prose-article mt-10">
            <h2 id="demo-reading">{c.title}</h2>
            {c.paragraphs.map((paragraph, i) => <p key={i}>{parseInline(paragraph, locale)}</p>)}
          </section>

          {/* Feature highlights */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {features.map(({ Icon, title, desc }) => (
              <div key={title} className="glass rounded-xl p-5 flex sm:flex-col items-start gap-4 sm:gap-3">
                <span aria-hidden="true" className={`${iconTile} w-10 h-10`}>
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-base font-semibold leading-snug text-slate-900 dark:text-slate-100 mb-1">{title}</p>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <CtaBlock text={t.demoCtaText} label={t.demoCtaBtn} href={localizedPath(locale, '/')} />
        </div>
      </PageMain>
      <SiteFooter />
    </>
  );
}
