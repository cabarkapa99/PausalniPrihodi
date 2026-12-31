import type { ReactNode } from "react";

import { CheckMark, DashMark, SoonMark } from "@/components/site/Marks";
import type { Plan } from "@/content/types";

// One plan as a card: its name, price, one line about it, what it includes and its action. The home
// page shows the comparison rows with the action at the bottom; the pricing page (`full`) shows the
// subtitle, every price with its note, the action under the price and the whole feature list.

export type PlanItem = { label: string; detail?: string; off?: boolean; soon?: boolean };

/** How the content marks something that is planned and not in the app yet: as a comparison value,
    and as the start of a feature line ("U pripremi: ..."). */
export const SOON = "U pripremi";

/** A feature line of a plan; one that starts with "U pripremi:" is shown as planned. */
export function featureItem(feature: string): PlanItem {
  const prefix = `${SOON}: `;
  return feature.startsWith(prefix) ? { label: feature.slice(prefix.length), soon: true } : { label: feature };
}

const PERIOD: Record<string, string> = { month: "mesečno", year: "godišnje", forever: "" };

export function PlanCard({
  plan,
  items,
  action,
  full = false,
  headingLevel = "h3",
  headingId,
}: {
  plan: Plan;
  items: PlanItem[];
  action: ReactNode;
  full?: boolean;
  headingLevel?: "h2" | "h3";
  headingId?: string;
}) {
  const Heading = headingLevel;
  const [first, ...rest] = plan.prices;
  return (
    <article className={`plan plan--${plan.key}${full ? " plan--full" : ""}`} aria-labelledby={headingId}>
      <div className="plan__head">
        <Heading className="plan__name" id={headingId}>
          {plan.name}
        </Heading>
        {full && plan.subtitle ? <p className="plan__sub">{plan.subtitle}</p> : null}
      </div>
      <p className="plan__price">
        <span className="plan__amount num">{first ? `${first.amount} €` : ""}</span>
        {first && PERIOD[first.period] ? <span className="plan__per">{PERIOD[first.period]}</span> : null}
        {first?.period === "forever" ? <span className="plan__alt">bez roka trajanja</span> : null}
        {full && first?.note ? <span className="plan__alt">{first.note}</span> : null}
        {rest.map((price) => (
          <span key={price.period} className="plan__alt">
            ili {price.amount} € {PERIOD[price.period]}
            {full && price.note ? <span className="plan__note">{price.note}</span> : null}
          </span>
        ))}
      </p>
      <p className="plan__text">{plan.description}</p>
      {full ? action : null}
      <ul className="plan__rows">
        {items.map((item) => (
          <li key={item.label} className={item.off ? "is-off" : item.soon ? "is-soon" : undefined}>
            {item.off ? <DashMark /> : item.soon ? <SoonMark /> : <CheckMark />}
            <span>
              {item.soon ? <span className="plan__soon">{SOON}</span> : null}
              {item.label}
              {item.detail ? <em>{item.detail}</em> : null}
            </span>
          </li>
        ))}
      </ul>
      {full ? null : action}
    </article>
  );
}
