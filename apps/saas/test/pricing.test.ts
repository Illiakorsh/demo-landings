import { describe, expect, it } from "vitest";
import { PLAN_TIERS, formatUsd, perMonthWhenYearly, priceFor, yearlySavings } from "@/lib/pricing";

describe("pricing math (SAS-02)", () => {
  it("lists Free, Team, Scale, Enterprise in order", () => {
    expect(PLAN_TIERS.map((p) => p.name)).toEqual(["Free", "Team", "Scale", "Enterprise"]);
  });

  it("monthly prices are $0, $29, $99", () => {
    expect(priceFor("Free", "monthly")).toEqual({ amount: 0, unit: "/mo" });
    expect(priceFor("Team", "monthly")).toEqual({ amount: 29, unit: "/mo" });
    expect(priceFor("Scale", "monthly")).toEqual({ amount: 99, unit: "/mo" });
  });

  it("yearly is 2 months free: $290 and $990 per year", () => {
    expect(priceFor("Free", "yearly")).toEqual({ amount: 0, unit: "/yr" });
    expect(priceFor("Team", "yearly")).toEqual({ amount: 290, unit: "/yr" });
    expect(priceFor("Scale", "yearly")).toEqual({ amount: 990, unit: "/yr" });
  });

  it("Enterprise has no public price", () => {
    expect(priceFor("Enterprise", "monthly")).toBeNull();
    expect(priceFor("Enterprise", "yearly")).toBeNull();
  });

  it("yearly savings equal exactly two months", () => {
    expect(yearlySavings("Team")).toBe(58);
    expect(yearlySavings("Scale")).toBe(198);
    expect(yearlySavings("Free")).toBe(0);
    expect(yearlySavings("Enterprise")).toBe(0);
  });

  it("per-month equivalent when billed yearly is rounded to cents", () => {
    expect(perMonthWhenYearly("Team")).toBe(24.17);
    expect(perMonthWhenYearly("Scale")).toBe(82.5);
    expect(perMonthWhenYearly("Free")).toBe(0);
  });

  it("formats dollars without trailing zeros for whole amounts", () => {
    expect(formatUsd(0)).toBe("$0");
    expect(formatUsd(290)).toBe("$290");
    expect(formatUsd(24.17)).toBe("$24.17");
    expect(formatUsd(82.5)).toBe("$82.50");
  });
});
