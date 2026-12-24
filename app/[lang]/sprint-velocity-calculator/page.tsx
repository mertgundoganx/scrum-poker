import { LandingPage, landingMetadata } from '@/app/LandingPage';
import { routeLocale, type LangParams } from '@/app/routeLocale';

export async function generateMetadata({ params }: LangParams) {
  return landingMetadata('velocity', await routeLocale(params));
}

export default async function Page({ params }: LangParams) {
  return <LandingPage page="velocity" locale={await routeLocale(params)} />;
}
