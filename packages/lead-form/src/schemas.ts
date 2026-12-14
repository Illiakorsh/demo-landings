import { z } from "zod";
import type { SiteId } from "./sites";

export const LIMITS = { name: 80, email: 254, phone: 30, promo: 40, text: 1000 } as const;

export const DENTAL_SERVICES = [
  "Check-up & cleaning",
  "Fillings",
  "Whitening",
  "Invisible aligners",
  "Implants",
  "Emergency visit",
  "Not sure yet",
] as const;
export const TIMES_OF_DAY = ["Morning", "Afternoon", "Evening"] as const;
export const TEAM_SIZES = ["1", "2–10", "11–50", "51+"] as const;
export const PLANS = ["Free", "Team", "Scale", "Enterprise"] as const;
export const TICKETS = ["Standard", "Live + code review", "Team of 3"] as const;

const blankToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : typeof v === "string" ? v.trim() : v;

const optionalText = (max: number) =>
  z.preprocess(blankToUndefined, z.string().max(max, `Please keep it under ${max} characters.`).optional());

const emailBase = () =>
  z.email({ error: "Please enter a valid email address." }).max(LIMITS.email, "Please enter a valid email address.");
const requiredEmail = () => z.preprocess((v) => (typeof v === "string" ? v.trim() : v), emailBase());
const optionalEmail = () => z.preprocess(blankToUndefined, emailBase().optional());

const name = z.preprocess(
  (v) => (typeof v === "string" ? v.trim() : v),
  z
    .string({ error: "Please enter your name." })
    .min(2, "Please enter your name.")
    .max(LIMITS.name, `Please keep it under ${LIMITS.name} characters.`),
);

const choice = <T extends readonly [string, ...string[]]>(options: T, message: string) =>
  z.enum(options, { error: message });

const phone = z.preprocess(
  (v) => (typeof v === "string" ? v.trim() : v),
  z
    .string({ error: "Please enter your phone number." })
    .max(LIMITS.phone, "Please enter a valid phone number.")
    .regex(/^\+?[\d\s().-]+$/, "Please enter a valid phone number.")
    .refine((s) => (s.match(/\d/g) ?? []).length >= 7, "Please enter a valid phone number."),
);

const isoDate = z.preprocess(
  blankToUndefined,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a date.")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Please pick a date.")
    .optional(),
);

export const dentalLeadSchema = z.object({
  name,
  phone,
  email: optionalEmail(),
  service: choice(DENTAL_SERVICES, "Please choose a service."),
  preferredDate: isoDate,
  timeOfDay: z.preprocess(blankToUndefined, choice(TIMES_OF_DAY, "Please choose a time of day.").optional()),
  comment: optionalText(LIMITS.text),
  consent: z.literal(true, { error: "Please confirm you agree to be contacted." }),
});

export const saasLeadSchema = z.object({
  email: requiredEmail(),
  name,
  teamSize: choice(TEAM_SIZES, "Please choose your team size."),
  plan: choice(PLANS, "Please choose a plan."),
  message: optionalText(LIMITS.text),
});

export const eventLeadSchema = z.object({
  name,
  email: requiredEmail(),
  ticket: choice(TICKETS, "Please choose a ticket."),
  promo: optionalText(LIMITS.promo),
});

export const leadSchemas = {
  dental: dentalLeadSchema,
  saas: saasLeadSchema,
  event: eventLeadSchema,
} as const;

export type LeadFields = {
  dental: z.output<typeof dentalLeadSchema>;
  saas: z.output<typeof saasLeadSchema>;
  event: z.output<typeof eventLeadSchema>;
};
export type LeadInput<S extends SiteId> = z.input<(typeof leadSchemas)[S]>;

export type FieldErrors = Record<string, string>;
export type ParseResult<S extends SiteId> =
  | { ok: true; data: LeadFields[S] }
  | { ok: false; fieldErrors: FieldErrors };

export function parseLead<S extends SiteId>(site: S, input: unknown): ParseResult<S> {
  const result = leadSchemas[site].safeParse(input ?? {});
  if (result.success) return { ok: true, data: result.data as LeadFields[S] };
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "_form");
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, fieldErrors };
}
