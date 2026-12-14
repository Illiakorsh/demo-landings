import { escapeHtml, truncateEscaped } from "./escape";
import type { LeadFields } from "./schemas";
import { SITES, type SiteId } from "./sites";

export const TELEGRAM_MAX_LENGTH = 4096;

export interface LeadMeta {
  pageUrl?: string | undefined;
  locale?: string | undefined;
  country?: string | undefined;
  receivedAt: Date;
}

const LABELS: { [S in SiteId]: [keyof LeadFields[S], string][] } = {
  dental: [
    ["name", "Name"],
    ["phone", "Phone"],
    ["email", "Email"],
    ["service", "Service"],
    ["preferredDate", "Preferred date"],
    ["timeOfDay", "Time of day"],
    ["comment", "Comment"],
  ],
  saas: [
    ["name", "Name"],
    ["email", "Work email"],
    ["teamSize", "Team size"],
    ["plan", "Plan"],
    ["message", "Message"],
  ],
  event: [
    ["name", "Name"],
    ["email", "Email"],
    ["ticket", "Ticket"],
    ["promo", "Promo code"],
  ],
};

function formatUtc(d: Date): string {
  return `${d.toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

interface Line {
  label: string;
  value: string; // already escaped
}

export function formatLeadMessage<S extends SiteId>(site: S, fields: LeadFields[S], meta: LeadMeta): string {
  const { prefix, name } = SITES[site];
  const header = `<b>${escapeHtml(`${prefix} ${name}`)}</b>`;

  const fieldLines: Line[] = [];
  for (const [key, label] of LABELS[site]) {
    const raw = fields[key];
    if (raw === undefined || raw === null || raw === "") continue;
    fieldLines.push({ label, value: escapeHtml(String(raw)) });
  }
  const metaLines: Line[] = [
    { label: "Time", value: escapeHtml(formatUtc(meta.receivedAt)) },
    { label: "Page", value: escapeHtml(meta.pageUrl || "unknown") },
    { label: "Language", value: escapeHtml(meta.locale || "unknown") },
    { label: "Country", value: escapeHtml(meta.country || "unknown") },
  ];
  const all = [...fieldLines, ...metaLines];

  const render = () =>
    [
      header,
      "",
      ...fieldLines.map((l) => `<b>${l.label}:</b> ${l.value}`),
      "",
      ...metaLines.map((l) => `<b>${l.label}:</b> ${l.value}`),
    ].join("\n");

  let text = render();
  // Shrink the longest value until the message fits.
  while (text.length > TELEGRAM_MAX_LENGTH) {
    const longest = all.reduce((a, b) => (b.value.length > a.value.length ? b : a));
    if (longest.value.length <= 1) break;
    const overflow = text.length - TELEGRAM_MAX_LENGTH;
    longest.value = truncateEscaped(longest.value, Math.max(1, longest.value.length - overflow));
    text = render();
  }
  return text;
}
