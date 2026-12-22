import LegalPage, { legalMetadata } from '@/components/LegalPage';

export const metadata = legalMetadata('Cookie Policy', 'cookie-policy');

export default function CookiePolicyPage() {
  return <LegalPage title="Cookie Policy" slug="cookie-policy" />;
}
