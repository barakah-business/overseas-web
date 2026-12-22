import LegalPage, { legalMetadata } from '@/components/LegalPage';

export const metadata = legalMetadata('Disclaimer', 'disclaimer');

export default function DisclaimerPage() {
  return <LegalPage title="Disclaimer" slug="disclaimer" />;
}
