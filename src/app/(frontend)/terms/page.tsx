import { LegalRoute, legalPageMetadata } from "@/components/landing/legal-route";

export const revalidate = 43200;

export const generateMetadata = () => legalPageMetadata("terms");

export default function TermsPage() {
  return <LegalRoute slug="terms" />;
}
