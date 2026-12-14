import { describe, expect, it } from "vitest";
import { LIMITS, parseLead } from "../src/index";

const dental = {
  name: "Ada Lovelace",
  phone: "+1 (555) 014-2000",
  service: "Whitening",
  consent: true,
};
const saas = {
  email: "ada@acme.dev",
  name: "Ada",
  teamSize: "2–10",
  plan: "Team",
};
const event = { name: "Ada", email: "ada@acme.dev", ticket: "Standard" };

describe("FORM-01 shared schema", () => {
  it("accepts minimal valid leads for every site", () => {
    expect(parseLead("dental", dental).ok).toBe(true);
    expect(parseLead("saas", saas).ok).toBe(true);
    expect(parseLead("event", event).ok).toBe(true);
  });

  it("reports every missing required field by name", () => {
    const r = parseLead("dental", {});
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.fieldErrors).sort()).toEqual(["consent", "name", "phone", "service"]);
  });

  it("requires consent to be exactly true on dental", () => {
    const r = parseLead("dental", { ...dental, consent: false });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.consent).toBeDefined();
  });

  it("rejects malformed email and phone", () => {
    const a = parseLead("event", { ...event, email: "not-an-email" });
    const b = parseLead("dental", { ...dental, phone: "call me" });
    expect(!a.ok && a.fieldErrors.email).toBeTruthy();
    expect(!b.ok && b.fieldErrors.phone).toBeTruthy();
  });

  it("rejects values outside the allowed option lists", () => {
    expect(parseLead("dental", { ...dental, service: "Brain surgery" }).ok).toBe(false);
    expect(parseLead("saas", { ...saas, plan: "Ultra" }).ok).toBe(false);
    expect(parseLead("saas", { ...saas, teamSize: "1000" }).ok).toBe(false);
    expect(parseLead("event", { ...event, ticket: "VIP" }).ok).toBe(false);
  });

  it("accepts Enterprise as a SaaS plan", () => {
    expect(parseLead("saas", { ...saas, plan: "Enterprise" }).ok).toBe(true);
  });

  it("enforces the length limits from the spec", () => {
    expect(LIMITS).toEqual({ name: 80, email: 254, phone: 30, promo: 40, text: 1000 });
    const long = (n: number) => "a".repeat(n);
    expect(parseLead("event", { ...event, name: long(81) }).ok).toBe(false);
    expect(parseLead("event", { ...event, name: long(80) }).ok).toBe(true);
    expect(parseLead("event", { ...event, promo: long(41) }).ok).toBe(false);
    expect(parseLead("dental", { ...dental, comment: long(1001) }).ok).toBe(false);
    expect(parseLead("saas", { ...saas, message: long(1000) }).ok).toBe(true);
  });

  it("treats empty optional fields as absent and trims text", () => {
    const r = parseLead("dental", { ...dental, name: "  Ada  ", email: "", comment: "   " });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data).toMatchObject({ name: "Ada" });
    expect("email" in r.data && r.data.email !== undefined).toBe(false);
    expect("comment" in r.data && r.data.comment !== undefined).toBe(false);
  });

  it("validates the optional preferred date format", () => {
    expect(parseLead("dental", { ...dental, preferredDate: "2027-01-15" }).ok).toBe(true);
    expect(parseLead("dental", { ...dental, preferredDate: "15/01/2027" }).ok).toBe(false);
  });

  it("drops unknown keys instead of forwarding them", () => {
    const r = parseLead("event", { ...event, isAdmin: true });
    expect(r.ok).toBe(true);
    if (r.ok) expect("isAdmin" in r.data).toBe(false);
  });
});
