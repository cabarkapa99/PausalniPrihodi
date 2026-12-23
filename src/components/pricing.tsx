import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, ArrowRight } from "lucide-react"
import Link from "next/link"
// Props of this section. Kept here while the redesign replaces the component.
export type PricingData = {
  heading: string
  subheading?: string | null
  plans?: Array<{
    name: string
    price: string
    period?: string | null
    features?: Array<{ value: string }> | null
    ctaText: string
    ctaUrl: string
  }> | null
}

export function Pricing({ heading, subheading, plans }: PricingData) {
  const pricingPlans = plans ?? []
  const isSinglePlan = pricingPlans.length === 1
  // A paid plan (leading amount > 0) is highlighted as the recommended one
  // when shown alongside the free plan. Prices are display strings that carry
  // their own currency (e.g. "0 RSD", "3 €").
  const isPaid = (price: string) =>
    Boolean(price) && (Number.parseFloat(price.trim().replace(",", ".")) || 0) > 0

  return (
    <section id="pricing" className="border-t border-border bg-card py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge
            variant="secondary"
            className="mb-4 rounded-full px-4 py-1.5"
          >
            {"Cene"}
          </Badge>
          <h2 className="text-pretty font-mono text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {heading}
          </h2>
          {subheading ? (
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {subheading}
            </p>
          ) : null}
        </div>

        <div
          className={`mx-auto mt-14 grid gap-6 ${
            isSinglePlan
              ? "max-w-3xl md:grid-cols-1"
              : "max-w-4xl md:grid-cols-2"
          }`}
        >
          {pricingPlans.map((plan) => {
            const featured = isSinglePlan || (!isSinglePlan && isPaid(plan.price))
            return (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border bg-background ${
                featured
                  ? "border-primary/30 p-10 shadow-sm ring-1 ring-primary/15"
                  : "border-border p-8"
              }`}
            >
              {!isSinglePlan && isPaid(plan.price) ? (
                <Badge className="absolute -top-3 right-6 rounded-full px-3 py-1">
                  {"Više mogućnosti"}
                </Badge>
              ) : null}
              <div>
                <h3 className="font-mono text-xl font-bold text-foreground">
                  {plan.name}
                </h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-muted-foreground">
                      {plan.period}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-8 flex-1">
                <ul className={isSinglePlan ? "grid gap-3 md:grid-cols-2" : "space-y-3"}>
                  {plan.features?.map((feature) => (
                    <li key={feature.value} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="text-sm text-foreground">{feature.value}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                asChild
                variant={featured ? "default" : "outline"}
                size="lg"
                className="mt-8 w-full gap-2"
              >
                <Link href={plan.ctaUrl}>
                  {plan.ctaText}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
