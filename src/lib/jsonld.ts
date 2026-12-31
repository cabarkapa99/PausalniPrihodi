import type { FaqContent, PricingContent } from "@/content/types";
import type { Site } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// Structured data (schema.org) for the home page. Built from the same content as the visible page,
// so prices and questions in the JSON-LD always match what a visitor reads.

type JsonLd = Record<string, unknown>;

const BILLING_DURATION = { month: "P1M", year: "P1Y" } as const;
const UNIT_CODE = { month: "MON", year: "ANN" } as const;

export function organizationJsonLd(site: Site, logoUrl: string): JsonLd {
  const { operator } = site;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: site.siteName,
    url: SITE_URL,
    logo: logoUrl,
    email: site.contactEmail,
    ...(site.contactPhone ? { telephone: site.contactPhone } : {}),
    ...(operator.legalName ? { legalName: operator.legalName } : {}),
    ...(operator.pib ? { taxID: operator.pib } : {}),
    ...(operator.registrationNumber
      ? { identifier: { "@type": "PropertyValue", propertyID: "MB", value: operator.registrationNumber } }
      : {}),
    ...(operator.address
      ? { address: { "@type": "PostalAddress", streetAddress: operator.address, addressCountry: "RS" } }
      : {}),
  };
}

export function websiteJsonLd(site: Site): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: site.siteName,
    url: SITE_URL,
    inLanguage: "sr-Latn",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** One Offer per plan; a plan with monthly and yearly prices carries both as price specifications. */
export function softwareApplicationJsonLd(site: Site, pricing: PricingContent): JsonLd {
  const offers = pricing.plans
    .filter((plan) => plan.prices.length > 0)
    .map((plan) => {
      const [first] = plan.prices;
      const recurring = plan.prices.filter(
        (line): line is typeof line & { period: "month" | "year" } => line.period !== "forever",
      );
      return {
        "@type": "Offer",
        name: plan.name,
        price: String(first.amount),
        priceCurrency: first.currency,
        url: `${SITE_URL}/cene`,
        ...(recurring.length > 0
          ? {
              priceSpecification: recurring.map((line) => ({
                "@type": "UnitPriceSpecification",
                price: String(line.amount),
                priceCurrency: line.currency,
                billingDuration: BILLING_DURATION[line.period],
                referenceQuantity: {
                  "@type": "QuantitativeValue",
                  value: 1,
                  unitCode: UNIT_CODE[line.period],
                },
              })),
            }
          : {}),
      };
    });

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.siteName,
    url: site.appUrl,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "sr-Latn",
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers,
  };
}

export function faqPageJsonLd(faq: FaqContent): JsonLd | null {
  if (faq.items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * JSON for a <script type="application/ld+json"> element. "<" is escaped so CMS text can never
 * close the script element early.
 */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, "\\u003c");
