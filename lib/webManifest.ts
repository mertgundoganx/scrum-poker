import type { MetadataRoute } from 'next';
import { getMeta } from '@/lib/meta';
import type { Locale } from '@/lib/translations';

/**
 * The web app manifest in one language: what an installed app is called and where it opens.
 *
 * English is `/manifest.webmanifest` (app/manifest.ts); every other language has its own at
 * `/<code>/manifest.webmanifest`, linked from that language's pages, so the app installed from
 * `/tr` has a Turkish name and opens on `/tr`. Each has its own `id`: the English one keeps
 * `/`, which is what the apps installed so far are known by.
 */
export function webManifest(locale: Locale): MetadataRoute.Manifest {
  const home = locale === 'en' ? '/' : `/${locale}`;
  const { title, description } = getMeta(locale).pages.home;
  return {
    name: title,
    short_name: 'Scrum Poker',
    description,
    id: home,
    start_url: home,
    scope: '/',
    lang: locale,
    dir: locale === 'ar' ? 'rtl' : 'ltr',
    display: 'standalone',
    background_color: '#FBFAF7',
    theme_color: '#FBFAF7',
    categories: ['productivity', 'utilities', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
