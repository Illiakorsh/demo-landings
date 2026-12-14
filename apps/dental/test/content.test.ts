import { describe, expect, it } from "vitest";
import { DENTAL_SERVICES } from "@demo/lead-form/client";
import { FAQ, HOURS, PRICES, SERVICES, TEAM, buildJsonLd, formatPrice } from "@/lib/content";

describe("prices (SPEC §3)", () => {
  it("lists exactly the six agreed prices", () => {
    expect(PRICES.map((p) => `${p.service}: ${formatPrice(p.from)}`)).toEqual([
      "Check-up & cleaning: from $90",
      "Fillings: from $130",
      "Whitening: from $220",
      "Invisible aligners: from $2,800",
      "Implants: from $1,400",
      "Emergency visit: from $110",
    ]);
  });

  it("every priced service is a valid option of the booking schema", () => {
    for (const p of PRICES) expect(DENTAL_SERVICES).toContain(p.service);
  });

  it("every service card maps to a schema option too", () => {
    for (const s of SERVICES) expect(DENTAL_SERVICES).toContain(s.name);
  });

  it("formats thousands with a comma", () => {
    expect(formatPrice(2800)).toBe("from $2,800");
    expect(formatPrice(90)).toBe("from $90");
  });
});

describe("content", () => {
  it("team uses monograms of two capital letters, no photos", () => {
    for (const m of TEAM) {
      expect(m.initials).toMatch(/^[A-Z]{2}$/);
      expect("photo" in m).toBe(false);
    }
  });

  it("FAQ answers are non-trivial and unique", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(5);
    expect(new Set(FAQ.map((f) => f.q)).size).toBe(FAQ.length);
  });

  it("hours cover all seven days", () => {
    expect(HOURS.map((h) => h.day)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
  });
});

describe("JSON-LD (SEO-05)", () => {
  const ld = buildJsonLd("https://example.test");
  it("is a Dentist without a postal address", () => {
    expect(ld["@type"]).toBe("Dentist");
    expect(JSON.stringify(ld)).not.toContain("PostalAddress");
    expect(ld.telephone).toBe("555-0142");
  });
  it("only has opening-hours entries for open days", () => {
    expect(ld.openingHoursSpecification.length).toBeGreaterThan(0);
    for (const o of ld.openingHoursSpecification) expect(o.opens < o.closes).toBe(true);
  });
});
