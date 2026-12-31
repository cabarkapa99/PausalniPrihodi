import { LegalRoute, legalPageMetadata } from "@/components/landing/legal-route";

export const revalidate = 43200;

export const generateMetadata = () => legalPageMetadata("refund");

export default function RefundPage() {
  return <LegalRoute slug="refund" />;
}
