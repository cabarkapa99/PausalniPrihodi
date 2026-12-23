import type { Metadata } from "next";

import logo from "@/assets/logos/logo.png";
import {
  ActionField,
  QuickAction,
  ClosingSection,
  ContactSection,
  FaqSection,
  ForeignSection,
  HookWindow,
  InvoiceSection,
  KpoSection,
  LimitsSection,
  PlannedSection,
  PlansSection,
  SefSection,
} from "@/components/landing/Sections";
import { ExampleRail } from "@/components/rail/ExampleRail";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { appLinks, getFaq, getLanding, getPricing, getSite, linkablePath, sectionByKey } from "@/lib/content";
import { faqPageJsonLd, organizationJsonLd, softwareApplicationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { belgradeDate } from "@/lib/limits";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 43200;

const homeCanonical = absoluteUrl("/");

export async function generateMetadata(): Promise<Metadata> {
  const [site, landing] = await Promise.all([getSite(), getLanding()]);
  return {
    title: { absolute: site.metaTitle },
    description: site.metaDescription,
    alternates: { canonical: homeCanonical },
    openGraph: {
      title: landing.shareTitle,
      description: landing.shareDescription,
      url: homeCanonical,
      siteName: site.siteName,
      locale: "sr_RS",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: landing.shareTitle,
      description: landing.shareDescription,
    },
  };
}

/** A section's link when its target may be shown (a guide only once it is published). */
const sectionLink = async (href: string) => (href && (await linkablePath(href)) ? href : null);

export default async function Home() {
  const [site, landing, pricing, faq] = await Promise.all([getSite(), getLanding(), getPricing(), getFaq()]);
  const links = appLinks(site);
  // The page is rendered on the server with the server's date; the strip applies the browser's own
  // date after it loads.
  const referenceDate = belgradeDate(new Date());
  const section = (key: string) => sectionByKey(landing, key);
  const [limitsLink, kpoLink, sefLink, plansLink, overHref] = await Promise.all([
    sectionLink(section("limiti").linkHref),
    sectionLink(section("kpo").linkHref),
    sectionLink(section("sef").linkHref),
    sectionLink(section("planovi").linkHref),
    sectionLink("/vodici/limiti-za-pausalce"),
  ]);

  return (
    <>
      <JsonLd data={organizationJsonLd(site, absoluteUrl(logo.src))} />
      <JsonLd data={websiteJsonLd(site)} />
      <JsonLd data={softwareApplicationJsonLd(site, pricing)} />
      <JsonLd data={faqPageJsonLd(faq)} />
      <Head place="home" appUrl={site.appUrl} />
      <main id="sadrzaj">
        <section className="stage bench" aria-labelledby="udarna">
          <ExampleRail
            referenceDate={referenceDate}
            overHref={overHref}
            hook={<HookWindow landing={landing} />}
            action={<ActionField landing={landing} signUp={links.signUp} />}
            quick={<QuickAction landing={landing} signUp={links.signUp} />}
          />
        </section>
        <InvoiceSection section={section("faktura")} />
        <LimitsSection section={section("limiti")} link={limitsLink} />
        <KpoSection section={section("kpo")} link={kpoLink} />
        <ForeignSection section={section("inostrani")} />
        <PlansSection section={section("planovi")} link={plansLink} pricing={pricing} />
        <SefSection section={section("sef")} link={sefLink} />
        <PlannedSection section={section("u-pripremi")} />
        <FaqSection faq={faq} />
        <ContactSection section={section("kontakt")} email={site.contactEmail} />
        <ClosingSection section={section("zavrsni-poziv")} landing={landing} signUp={links.signUp} />
      </main>
      <Footer site={site} />
    </>
  );
}
