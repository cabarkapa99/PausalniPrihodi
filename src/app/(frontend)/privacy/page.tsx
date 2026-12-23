import { LegalRoute, legalPageMetadata } from "@/components/landing/legal-route";

export const revalidate = 43200;

export const generateMetadata = () => legalPageMetadata("privacy");

export default function PrivacyPage() {
  return <LegalRoute slug="privacy" />;
}
