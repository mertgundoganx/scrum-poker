import type { MetadataRoute } from 'next';
import { webManifest } from '@/lib/webManifest';

/** The English manifest; the other languages' are app/[lang]/manifest.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return webManifest('en');
}
