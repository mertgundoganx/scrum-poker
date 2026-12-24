import type { Metadata, Viewport } from 'next';
import { ROOT_METADATA } from '@/lib/seo';
import { PREFIXED_LOCALES } from '@/lib/translations';
import { RootDocument, VIEWPORT } from '@/app/RootDocument';
import { PageTransition } from '@/app/PageTransition';
import { routeLocale, type LangParams } from '@/app/routeLocale';

/*
 * Root layout of the pages in every language but English: /tr, /de/guide, /fr/blog/….
 * Each language is built ahead of time; any other first segment is a 404.
 */

/** The shared metadata, with this language's web app manifest in place of the English one. */
export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { ...ROOT_METADATA, manifest: `/${await routeLocale(params)}/manifest.webmanifest` };
}
export const viewport: Viewport = VIEWPORT;

export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map(lang => ({ lang }));
}

export default async function LocalizedLayout({ children, params }: LangParams & { children: React.ReactNode }) {
  return (
    <RootDocument locale={await routeLocale(params)}>
      <PageTransition>{children}</PageTransition>
    </RootDocument>
  );
}
