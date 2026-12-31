import { LegalRoute, legalPageMetadata } from "@/components/landing/legal-route";

export const revalidate = 43200;

export const generateMetadata = () => legalPageMetadata("cookies");

export default function CookiesPage() {
  return <LegalRoute slug="cookies" />;
}
