import type { Metadata } from "next";

import logo from "@/assets/logos/logo.png";
import {
  BooksSection,
  ClosingSection,
  ContactSection,
  FaqSection,
  Hero,
  InvoiceSection,
  limitsForStage,
  PlansSection,
  SefSection,
  TrySection,
} from "@/components/landing/Sections";
import { LimitDemo } from "@/components/limits/LimitDemo";
import { YearStage } from "@/components/scene/YearStage";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { rail } from "@/content/rail";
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

  const limits = limitsForStage({ section: section("limiti"), link: limitsLink });

  return (
    <>
      <JsonLd data={organizationJsonLd(site, absoluteUrl(logo.src))} />
      <JsonLd data={websiteJsonLd(site)} />
      <JsonLd data={softwareApplicationJsonLd(site, pricing)} />
      <JsonLd data={faqPageJsonLd(faq)} />
      <Head place="home" appUrl={site.appUrl} />
      <main id="sadrzaj">
        {limits.steps ? (
          <YearStage
            referenceDate={referenceDate}
            hero={<Hero landing={landing} signUp={links.signUp} />}
            intro={limits.intro}
            steps={[limits.steps[0], limits.steps[1]]}
            more={limits.more}
          />
        ) : (
          <Hero landing={landing} signUp={links.signUp} />
        )}
        <TrySection title={rail.story.tryTitle} lead={rail.story.tryLead}>
          <LimitDemo referenceDate={referenceDate} overHref={overHref} />
        </TrySection>
        <InvoiceSection section={section("faktura")} />
        <BooksSection kpo={section("kpo")} kpoLink={kpoLink} foreign={section("inostrani")} />
        <PlansSection section={section("planovi")} link={plansLink} pricing={pricing} signUp={links.signUp} />
        <SefSection section={section("sef")} link={sefLink} planned={section("u-pripremi")} />
        <FaqSection faq={faq} />
        <ContactSection section={section("kontakt")} email={site.contactEmail} />
        <ClosingSection section={section("zavrsni-poziv")} landing={landing} signUp={links.signUp} />
      </main>
      <Footer site={site} />
    </>
  );
}
