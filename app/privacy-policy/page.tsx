import LegalPage, { legalMetadata } from '@/components/LegalPage';

export const metadata = legalMetadata('Privacy Policy', 'privacy-policy');

export default function PrivacyPolicyPage() {
  return <LegalPage title="Privacy Policy" slug="privacy-policy" />;
}
