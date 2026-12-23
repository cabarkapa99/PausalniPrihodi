import type { Metadata } from "next";

import { ClosingSection, FaqSection } from "@/components/landing/Sections";
import { PlanCard } from "@/components/landing/PlanCard";
import { Footer } from "@/components/site/Footer";
import { Head } from "@/components/site/Head";
import { Paragraphs } from "@/components/site/InlineText";
import { ArrowMark, CheckMark, DashMark } from "@/components/site/Marks";
import { appLinks, getLanding, getPricing, getSite, sectionByKey } from "@/lib/content";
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

/** A comparison value: "Da" a tick, "Ne" a dash (both with their word for screen readers), else the words. */
function Value({ value }: { value: string }) {
  if (value === "Da" || value === "Ne") {
    return (
      <span className={value === "Ne" ? "compare__mark is-off" : "compare__mark"}>
        {value === "Da" ? <CheckMark /> : <DashMark />}
        <span className="sr-only">{value}</span>
      </span>
    );
  }
  return <>{value}</>;
}

export default async function PricingPage() {
  const [site, pricing, landing] = await Promise.all([getSite(), getPricing(), getLanding()]);
  const links = appLinks(site);
  const [freePlan, proPlan] = pricing.plans;

  return (
    <>
      <Head place="cene" appUrl={site.appUrl} />
      <main id="sadrzaj">
        <div className="wrap page-head">
          <h1 className="h1">{pricing.heading}</h1>
          <div className="lead prose-block">
            {/* A price and its currency stay on one line ("3 €", not "3" and "€" on the next). */}
            <Paragraphs text={pricing.intro.replace(/(\d) (€|RSD)/g, "$1\u00a0$2")} />
          </div>
        </div>

        <div className="wrap price-plans">
          {pricing.plans.map((plan) => (
            <PlanCard
              key={plan.key}
              full
              plan={plan}
              headingLevel="h2"
              headingId={`plan-${plan.key}`}
              items={plan.features.map((feature) => ({ label: feature }))}
              action={
                <a className={`btn ${plan.key === "free" ? "btn--primary" : "btn--quiet"}`} href={links.signUp}>
                  {plan.actionLabel}
                  <ArrowMark />
                </a>
              }
            />
          ))}
        </div>

        {pricing.comparison.length > 0 && freePlan && proPlan ? (
          <section className="sec compare" aria-labelledby="poredjenje">
            <div className="wrap compare__grid">
              <h2 id="poredjenje" className="h2">
                Poređenje planova
              </h2>
              <div className="compare__body">
                <table className="compare__table">
                  <thead>
                    <tr>
                      <td />
                      <th scope="col">{freePlan.name}</th>
                      <th scope="col">{proPlan.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricing.comparison.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        <td data-plan={freePlan.name}>
                          <Value value={row.free} />
                        </td>
                        <td data-plan={proPlan.name}>
                          <Value value={row.pro} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {pricing.footnote ? <p className="compare__note">{pricing.footnote}</p> : null}
              </div>
            </div>
          </section>
        ) : pricing.footnote ? (
          <p className="wrap compare__note">{pricing.footnote}</p>
        ) : null}

        {pricing.explanation.length > 0 ? (
          <div className="sec sec--tint">
            <div className="wrap notes">
              {pricing.explanation.map((block, index) => (
                <section key={block.title} className="note" aria-labelledby={`kako-${index}`}>
                  <h2 id={`kako-${index}`} className="h3">
                    {block.title}
                  </h2>
                  <div className="note__body prose-block">
                    <Paragraphs text={block.body} />
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : null}

        {pricing.questions.length > 0 ? (
          <FaqSection faq={{ heading: "Pitanja o ceni", items: pricing.questions }} />
        ) : null}

        <ClosingSection section={sectionByKey(landing, "zavrsni-poziv")} landing={landing} signUp={links.signUp} />
      </main>
      <Footer site={site} />
    </>
  );
}
