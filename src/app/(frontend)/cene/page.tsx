import type { Metadata } from "next";

import { InnerRail } from "@/components/rail/InnerRail";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { Paragraphs } from "@/components/site/InlineText";
import { ArrowMark, ChevronMark, TapeMark } from "@/components/site/Marks";
import { Fitted, Splice } from "@/components/site/Splice";
import { appLinks, formatPeriod, formatPrice, getLanding, getPricing, getSite } from "@/lib/content";
import { belgradeDate } from "@/lib/limits";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 43200;

export async function generateMetadata(): Promise<Metadata> {
  const pricing = await getPricing();
  const canonical = absoluteUrl("/cene");
  return {
    title: { absolute: pricing.metaTitle },
    description: pricing.metaDescription,
    alternates: { canonical },
    openGraph: { title: pricing.metaTitle, description: pricing.metaDescription, url: canonical },
  };
}

export default async function PricingPage() {
  const [site, pricing, landing] = await Promise.all([getSite(), getPricing(), getLanding()]);
  const links = appLinks(site);

  return (
    <>
      <Head place="cene" appUrl={site.appUrl} />
      <div className="page-strip">
        <InnerRail referenceDate={belgradeDate(new Date())} calculatorLabel={landing.secondaryActionLabel} />
      </div>
      <main id="sadrzaj" className="pricing bench">
        <Splice as="h1" className="pricing__title">
          {pricing.heading}
        </Splice>
        <div className="pricing__intro text">
          <Paragraphs text={pricing.intro} />
        </div>

        {pricing.plans.map((plan) => (
          <section key={plan.key} className="plan" aria-labelledby={`plan-${plan.key}`}>
            <div className="plan__head">
              <h2 className="plan__name headline" id={`plan-${plan.key}`}>
                {plan.name}
              </h2>
              {plan.subtitle ? <p className="plan__sub">{plan.subtitle}</p> : null}
              <div className="plan__prices">
                {plan.prices.map((line) => (
                  <p key={`${line.amount}-${line.period}`} className="plan__price">
                    <span className="plan__amount">{formatPrice(line)}</span>
                    <span className="plan__period">{formatPeriod(line)}</span>
                    {line.note ? <span className="plan__note">{line.note}</span> : null}
                  </p>
                ))}
              </div>
            </div>
            <div className="window plan__features">
              {plan.description ? <p className="plan__desc">{plan.description}</p> : null}
              <ul className="plan__list">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <TapeMark />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <div className="plan__act field--orange">
              <a className={`action${plan.key === "free" ? " action--plate" : ""}`} href={links.signUp}>
                {plan.actionLabel}
                <ArrowMark />
              </a>
            </div>
          </section>
        ))}

        {pricing.footnote ? <p className="pricing__footnote">{pricing.footnote}</p> : null}

        <div className="pricing__how window ledger">
          {pricing.explanation.map((block, index) => (
            <section key={block.title} className="ledger__row" aria-labelledby={`kako-${index}`}>
              <h2 id={`kako-${index}`}>{block.title}</h2>
              <div className="text">
                <Paragraphs text={block.body} />
              </div>
            </section>
          ))}
        </div>

        {pricing.questions.length > 0 ? (
          <section className="sec sec--faq bench pricing__q" aria-labelledby="pitanja-o-ceni">
            <div className="sec__title field--orange fit">
              <Fitted as="h2" id="pitanja-o-ceni" text="Pitanja o ceni" max="6rem" />
            </div>
            <div className="faq">
              {pricing.questions.map((item) => (
                <details key={item.question} className="window window--small faq__item">
                  <summary>
                    <span>{item.question}</span>
                    <ChevronMark className="faq__chevron" />
                  </summary>
                  <div className="faq__answer text">
                    <Paragraphs text={item.answer} />
                  </div>
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <Footer site={site} />
    </>
  );
}
