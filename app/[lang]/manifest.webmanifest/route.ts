import { PREFIXED_LOCALES } from '@/lib/translations';
import { webManifest } from '@/lib/webManifest';
import { routeLocale, type LangParams } from '@/app/routeLocale';

/* The web app manifest of a language other than English (see lib/webManifest.ts). Built ahead of time. */

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map(lang => ({ lang }));
}

export async function GET(_request: Request, { params }: LangParams) {
  return Response.json(webManifest(await routeLocale(params)), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
}
