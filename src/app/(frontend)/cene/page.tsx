import type { Metadata } from "next";

import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { appLinks, formatPeriod, formatPrice, getPricing, getSite, paragraphs } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

// Pricing. Content only: the redesign gives this page its look.

export const revalidate = 43200;

export async function generateMetadata(): Promise<Metadata> {
  const pricing = await getPricing();
  const canonical = absoluteUrl("/cene");
  return {
    title: pricing.heading,
    description: pricing.intro,
    alternates: { canonical },
    openGraph: { title: pricing.heading, description: pricing.intro, url: canonical },
  };
}

export default async function PricingPage() {
  const [site, pricing] = await Promise.all([getSite(), getPricing()]);
  const links = appLinks(site);

  return (
    <div className="min-h-screen bg-background">
      <Navbar siteName={site.siteName} appUrl={site.appUrl} />
      <main className="container py-12">
        <h1>{pricing.heading}</h1>
        {paragraphs(pricing.intro).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}

        {pricing.plans.map((plan) => (
          <section key={plan.key} aria-labelledby={`plan-${plan.key}`}>
            <h2 id={`plan-${plan.key}`}>{plan.name}</h2>
            {plan.description ? <p>{plan.description}</p> : null}
            <ul>
              {plan.prices.map((line) => (
                <li key={`${line.amount}-${line.period}`}>
                  {formatPrice(line)} {formatPeriod(line)}
                  {line.note ? ` (${line.note})` : null}
                </li>
              ))}
            </ul>
            <ul>
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <a href={links.signUp}>{plan.actionLabel}</a>
          </section>
        ))}

        {pricing.questions.length > 0 ? (
          <section aria-labelledby="pricing-questions">
            <h2 id="pricing-questions">Pitanja o cenama</h2>
            <dl>
              {pricing.questions.map((item) => (
                <div key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>
                    {paragraphs(item.answer).map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </main>
      <Footer siteName={site.siteName} />
    </div>
  );
}
