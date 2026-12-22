import LegalPage, { legalMetadata } from '@/components/LegalPage';

export const metadata = legalMetadata('Terms & Conditions', 'terms');

export default function TermsPage() {
  return <LegalPage title="Terms & Conditions" slug="terms" />;
}
