export type PlanName = "Free" | "Team" | "Scale" | "Enterprise";
export type Billing = "monthly" | "yearly";

export interface PlanTier {
  name: PlanName;
  /** Monthly list price in USD; null means "contact sales". */
  monthly: number | null;
  blurb: string;
  features: readonly string[];
  cta: string;
}

/** SAS-02: Free $0, Team $29/mo, Scale $99/mo. Yearly = 2 months free. */
export const PLAN_TIERS: readonly PlanTier[] = [
  {
    name: "Free",
    monthly: 0,
    blurb: "For side projects and first experiments.",
    features: ["1M events a month", "1 project", "30 days of history", "Community support"],
    cta: "Start free",
  },
  {
    name: "Team",
    monthly: 29,
    blurb: "For product teams that ship every week.",
    features: ["10M events a month", "Unlimited projects", "12 months of history", "Release overlay on every chart", "Email support"],
    cta: "Choose Team",
  },
  {
    name: "Scale",
    monthly: 99,
    blurb: "For several squads sharing one source of truth.",
    features: ["100M events a month", "SAML single sign-on", "36 months of history", "Warehouse export", "Priority support"],
    cta: "Choose Scale",
  },
  {
    name: "Enterprise",
    monthly: null,
    blurb: "For regulated or very high-volume products.",
    features: ["Custom event volume", "Dedicated region", "99.95% uptime SLA", "Security review", "Named onboarding lead"],
    cta: "Contact sales",
  },
];

const MONTHS_PAID_PER_YEAR = 10; // 12 months for the price of 10

function tier(name: PlanName): PlanTier {
  const t = PLAN_TIERS.find((p) => p.name === name);
  if (!t) throw new Error(`Unknown plan: ${name}`);
  return t;
}

export function priceFor(name: PlanName, billing: Billing): { amount: number; unit: "/mo" | "/yr" } | null {
  const { monthly } = tier(name);
  if (monthly === null) return null;
  return billing === "monthly" ? { amount: monthly, unit: "/mo" } : { amount: monthly * MONTHS_PAID_PER_YEAR, unit: "/yr" };
}

/** What yearly billing saves against twelve monthly payments (always two months). */
export function yearlySavings(name: PlanName): number {
  const { monthly } = tier(name);
  return monthly === null ? 0 : monthly * 12 - monthly * MONTHS_PAID_PER_YEAR;
}

export function perMonthWhenYearly(name: PlanName): number {
  const yearly = priceFor(name, "yearly");
  return yearly ? Math.round((yearly.amount / 12) * 100) / 100 : 0;
}

export function formatUsd(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
