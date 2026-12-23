import type { Metadata } from "next"

import logo from "@/assets/logos/logo.png"
import { AppPreview } from "@/components/app-preview"
import { BentoGrid } from "@/components/bento-grid"
import { Contact } from "@/components/contact"
import { FAQ } from "@/components/faq"
import { FeatureDeepDive } from "@/components/feature-deep-dive"
import { FinalCTA } from "@/components/final-cta"
import { Footer } from "@/components/footer"
import { Hero } from "@/components/hero"
import { SectionReveal } from "@/components/landing/section-reveal"
import { Navbar } from "@/components/navbar"
import { Pricing } from "@/components/pricing"
import { JsonLd } from "@/components/seo/JsonLd"
import {
  appLinks,
  formatPeriod,
  formatPrice,
  getFaq,
  getLanding,
  getPricing,
  getSite,
  paragraphs,
  sectionByKey,
} from "@/lib/content"
import {
  faqPageJsonLd,
  organizationJsonLd,
  softwareApplicationJsonLd,
  websiteJsonLd,
} from "@/lib/jsonld"
import { absoluteUrl } from "@/lib/site"

export const revalidate = 43200

const homeCanonical = absoluteUrl("/")

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite()
  const ogImageUrl = site.ogImageUrl ? absoluteUrl(site.ogImageUrl) : null

  return {
    title: { absolute: site.metaTitle },
    description: site.metaDescription,
    alternates: { canonical: homeCanonical },
    openGraph: {
      title: site.metaTitle,
      description: site.metaDescription,
      url: homeCanonical,
      siteName: site.siteName,
      locale: "sr_RS",
      type: "website",
      images: ogImageUrl ? [{ url: ogImageUrl }] : [],
    },
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title: site.metaTitle,
      description: site.metaDescription,
      images: ogImageUrl ? [ogImageUrl] : [],
    },
  }
}

// Icons for the current feature grid, by position. The redesign replaces this component.
const FEATURE_ICONS = ["FileText", "Gauge", "Repeat", "QrCode", "Globe", "Users"]

export default async function Home() {
  const [site, landing, pricing, faq] = await Promise.all([
    getSite(),
    getLanding(),
    getPricing(),
    getFaq(),
  ])
  const links = appLinks(site)
  const features = sectionByKey(landing, "funkcije")
  const contact = sectionByKey(landing, "kontakt")
  const closing = sectionByKey(landing, "zavrsni-poziv")
  const appPreview = sectionByKey(landing, "faktura")

  return (
    <div className="min-h-screen bg-background">
      <JsonLd data={organizationJsonLd(site, absoluteUrl(logo.src))} />
      <JsonLd data={websiteJsonLd(site)} />
      <JsonLd data={softwareApplicationJsonLd(site, pricing)} />
      <JsonLd data={faqPageJsonLd(faq)} />
      <Navbar siteName={site.siteName} appUrl={site.appUrl} />
      <main>
        <Hero
          heading={landing.hook}
          subheading={landing.supportingLine}
          primaryCtaText={landing.primaryActionLabel}
          primaryCtaUrl={links.signUp}
          secondaryCtaText={landing.secondaryActionLabel}
          secondaryCtaUrl="/kalkulator"
        />
        <SectionReveal delayMs={50}>
          <BentoGrid
            heading={features.title}
            items={features.items.map((item, index) => ({
              iconName: FEATURE_ICONS[index % FEATURE_ICONS.length],
              title: item.title,
              description: item.text,
            }))}
          />
        </SectionReveal>
        <SectionReveal delayMs={90}>
          <AppPreview
            eyebrow="Primer"
            heading={appPreview.title}
            description={paragraphs(appPreview.body).join(" ")}
            appUrl={site.appUrl}
            ctaText={landing.primaryActionLabel}
            ctaUrl={links.signUp}
          />
        </SectionReveal>
        <SectionReveal delayMs={110}>
          <FeatureDeepDive />
        </SectionReveal>
        <SectionReveal delayMs={150}>
          <Pricing
            heading={pricing.heading}
            subheading={pricing.intro}
            plans={pricing.plans.map((plan) => {
              const [first, ...rest] = plan.prices
              return {
                name: plan.name,
                price: first ? formatPrice(first) : "",
                period: first
                  ? [`/${formatPeriod(first)}`, ...rest.map((line) => `ili ${formatPrice(line)} ${formatPeriod(line)}`)].join(" ")
                  : "",
                features: plan.features.map((value) => ({ value })),
                ctaText: plan.actionLabel,
                ctaUrl: links.signUp,
              }
            })}
          />
        </SectionReveal>
        <SectionReveal delayMs={170}>
          <FAQ heading={faq.heading} items={faq.items} />
        </SectionReveal>
        <SectionReveal delayMs={190}>
          <FinalCTA
            heading={closing.title}
            subheading={paragraphs(closing.body).join(" ")}
            primaryCtaText={landing.primaryActionLabel}
            primaryCtaUrl={links.signUp}
            secondaryCtaText={landing.signInLabel}
            secondaryCtaUrl={links.signIn}
          />
        </SectionReveal>
        <SectionReveal delayMs={230}>
          <Contact
            heading={contact.title}
            subheading={paragraphs(contact.body).join(" ")}
            email={site.contactEmail}
          />
        </SectionReveal>
      </main>
      <Footer siteName={site.siteName} />
    </div>
  )
}
