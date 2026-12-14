import { describe, expect, it } from "vitest";
import { TELEGRAM_MAX_LENGTH, escapeHtml, formatLeadMessage } from "../src/index";

const meta = {
  pageUrl: "https://hollowmere.vercel.app/#book",
  locale: "en-GB",
  country: "UA",
  receivedAt: new Date("2026-12-14T09:05:07.000Z"),
};

describe("TG-01 header", () => {
  it.each([
    ["dental", "[Dental] Hollowmere Dental Studio"],
    ["saas", "[SaaS] Tracelane"],
    ["event", "[Event] Shipwright Sprint"],
  ] as const)("%s message starts with its prefix and site name", (site, header) => {
    const fields =
      site === "dental"
        ? { name: "A", phone: "5550142", service: "Whitening", consent: true }
        : site === "saas"
          ? { email: "a@b.co", name: "A", teamSize: "1", plan: "Free" }
          : { name: "A", email: "a@b.co", ticket: "Standard" };
    const text = formatLeadMessage(site, fields as never, meta);
    expect(text.split("\n")[0]).toContain(header);
  });
});

describe("TG-02 content", () => {
  const text = formatLeadMessage(
    "dental",
    {
      name: "Ada",
      phone: "555 0142",
      service: "Implants",
      consent: true,
      email: "ada@example.com",
      preferredDate: "2027-01-15",
      timeOfDay: "Morning",
      comment: "Sensitive tooth",
    },
    meta,
  );

  it("includes every filled field", () => {
    for (const v of ["Ada", "555 0142", "Implants", "ada@example.com", "2027-01-15", "Morning", "Sensitive tooth"]) {
      expect(text).toContain(v);
    }
  });

  it("includes UTC time, page URL, browser language and country", () => {
    expect(text).toContain("2026-12-14 09:05:07 UTC");
    expect(text).toContain(meta.pageUrl);
    expect(text).toContain("en-GB");
    expect(text).toContain("UA");
  });

  it("omits optional fields that were not filled", () => {
    const t = formatLeadMessage("event", { name: "A", email: "a@b.co", ticket: "Standard" }, meta);
    expect(t).not.toMatch(/Promo/i);
  });

  it("shows 'unknown' when language or country is missing", () => {
    const t = formatLeadMessage("event", { name: "A", email: "a@b.co", ticket: "Standard" }, {
      ...meta,
      locale: undefined,
      country: undefined,
    });
    expect(t.match(/unknown/g)?.length).toBe(2);
  });
});

describe("TG-03 escaping and length", () => {
  it("escapes & < > in a value", () => {
    expect(escapeHtml(`<b>Tom & "Jerry"</b>`)).toBe(`&lt;b&gt;Tom &amp; "Jerry"&lt;/b&gt;`);
  });

  it("escapes user values and meta but keeps its own formatting tags", () => {
    const t = formatLeadMessage(
      "event",
      { name: "<script>x</script>", email: "a@b.co", ticket: "Standard", promo: "*bold* _x_ & co" },
      { ...meta, pageUrl: "https://x.dev/?a=<i>", locale: "<en>" },
    );
    expect(t).not.toContain("<script>");
    expect(t).toContain("&lt;script&gt;");
    expect(t).toContain("&amp; co");
    expect(t).not.toContain("<i>");
    expect(t).not.toContain("<en>");
    expect(t).toMatch(/<b>[^<]+<\/b>/);
  });

  it("never exceeds the Telegram limit and never cuts an entity in half", () => {
    const t = formatLeadMessage(
      "dental",
      { name: "&".repeat(80), phone: "5550142", service: "Implants", consent: true, comment: "&<>".repeat(333) },
      { ...meta, pageUrl: "https://x.dev/" + "&".repeat(2000) },
    );
    expect(TELEGRAM_MAX_LENGTH).toBe(4096);
    expect(t.length).toBeLessThanOrEqual(4096);
    const stripped = t.replace(/&(amp|lt|gt);/g, "");
    expect(stripped).not.toContain("&");
    expect(t.split("\n")[0]).toContain("[Dental]");
  });
});
