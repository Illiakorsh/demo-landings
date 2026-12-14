"use client";

import { useState } from "react";
import { PLAN_TIERS, formatUsd, perMonthWhenYearly, priceFor, yearlySavings, type Billing } from "@/lib/pricing";
import { PlanLink } from "./PlanLink";
import { Reveal } from "./Reveal";

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <section id="pricing" className="section" aria-labelledby="pricing-title">
      <div className="wrap">
        <Reveal className="sec-head sec-head-row">
          <div>
            <h2 id="pricing-title">Pricing that follows your events.</h2>
            <p>Start free. Pay when volume grows, not when the team does. Every paid plan includes unlimited seats.</p>
          </div>
          <div className="toggle" role="group" aria-label="Billing period">
            <button type="button" aria-pressed={billing === "monthly"} onClick={() => setBilling("monthly")}>
              Monthly
            </button>
            <button type="button" aria-pressed={billing === "yearly"} onClick={() => setBilling("yearly")}>
              Yearly <span className="save">2 months free</span>
            </button>
          </div>
        </Reveal>
        <p className="sr-only" role="status">
          Showing {billing} prices.
        </p>

        <div className="plans">
          {PLAN_TIERS.map((t) => {
            const price = priceFor(t.name, billing);
            const yearly = billing === "yearly" && t.monthly ? t : null;
            return (
              <Reveal key={t.name} className={`plan${t.name === "Team" ? " plan-feat" : ""}`}>
                <div data-plan={t.name} className="plan-in">
                  <h3>{t.name}</h3>
                  <p className="blurb">{t.blurb}</p>
                  <p className="price">
                    <span className="num amount" data-price>
                      {price ? formatUsd(price.amount) : "Custom"}
                    </span>
                    {price && t.monthly ? <span className="unit">{price.unit}</span> : null}
                  </p>
                  <p className="price-note">
                    {yearly
                      ? `2 months free · save ${formatUsd(yearlySavings(t.name))} (${formatUsd(perMonthWhenYearly(t.name))}/mo)`
                      : price === null
                        ? "Volume pricing, annual contract"
                        : t.monthly === 0
                          ? "Free forever, no card"
                          : "Billed monthly, cancel anytime"}
                  </p>
                  <PlanLink plan={t.name} className={`btn ${t.name === "Team" ? "btn-primary" : "btn-ghost"} plan-cta`}>
                    {t.cta}
                  </PlanLink>
                  <ul className="feat">
                    {t.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
