import { LandingPage, landingMetadata } from '@/app/LandingPage';

export async function generateMetadata() {
  return landingMetadata('jira', 'en');
}

export default function Page() {
  return <LandingPage page="jira" locale="en" />;
}
