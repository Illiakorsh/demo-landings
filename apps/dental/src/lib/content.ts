import type { DENTAL_SERVICES } from "@demo/lead-form/client";
import { SITE } from "./site";

type Service = Exclude<(typeof DENTAL_SERVICES)[number], "Not sure yet">;

export const CONTACT = {
  phone: "555-0142",
  phoneHref: "tel:5550142",
  email: "hello@example.com",
  street: "14 Quay Street",
  city: "Port Ellery",
} as const;

export const SERVICES: { name: Service; blurb: string }[] = [
  { name: "Check-up & cleaning", blurb: "Forty minutes, no rush. We look, photograph what we see, polish and plan the next six months with you." },
  { name: "Fillings", blurb: "Tooth-coloured materials, matched in daylight. We numb well and tell you what is happening before it does." },
  { name: "Whitening", blurb: "Two visits or a take-home kit, built around your enamel. We stop when the shade is natural, not when it is loud." },
  { name: "Invisible aligners", blurb: "A scan, a preview of the finish and a fixed price for the whole course. Check-ins are every six weeks." },
  { name: "Implants", blurb: "Planned on a 3D scan, placed over two short visits, with the cost of each stage written down first." },
  { name: "Emergency visit", blurb: "Pain, a chipped tooth or a lost filling: call before 10:00 and we will see you the same day." },
];

export const PRICES: { service: Service; from: number; note: string }[] = [
  { service: "Check-up & cleaning", from: 90, note: "40 minutes, X-rays if needed" },
  { service: "Fillings", from: 130, note: "Per tooth, tooth-coloured" },
  { service: "Whitening", from: 220, note: "Clinic or take-home" },
  { service: "Invisible aligners", from: 2800, note: "Full course, fixed price" },
  { service: "Implants", from: 1400, note: "Per implant, before crown" },
  { service: "Emergency visit", from: 110, note: "Same-day when you call early" },
];

export function formatPrice(from: number): string {
  return `from $${from.toLocaleString("en-US")}`;
}

export const PRINCIPLES = [
  { title: "We show before we tell", text: "A small camera and a screen: you see your own teeth at the same moment we do." },
  { title: "Options come with prices", text: "Every plan is written down with a number. You take it home and decide in your own time." },
  { title: "Nothing starts without a yes", text: "No treatment on the day you did not expect it. You can stop us at any point, with a raised hand." },
] as const;

export const TEAM = [
  { name: "Dr. Imogen Hale", role: "Principal dentist", initials: "IH" },
  { name: "Dr. Tobias Wren", role: "Implants and restorative", initials: "TW" },
  { name: "Odile Marsh", role: "Dental hygienist", initials: "OM" },
  { name: "Jonas Pell", role: "Practice manager", initials: "JP" },
] as const;

export const TESTIMONIALS = [
  {
    quote: "I had avoided dentists for nine years. Dr. Hale put the mirror on the screen, pointed at the one tooth that mattered and told me the price before I had sat all the way back.",
    who: "Marta K.",
    detail: "Patient since 2021",
    lead: true,
  },
  { quote: "The aligner plan came as a single sheet with every visit and every cost on it. No surprises, which is not what I expected from a dentist.", who: "Callum R.", detail: "Invisible aligners", lead: false },
  { quote: "Chipped a tooth on a Tuesday, rang at nine, sat in the chair at eleven.", who: "Sunita P.", detail: "Emergency visit", lead: false },
] as const;

export const FAQ = [
  { q: "Does it hurt?", a: "We numb thoroughly and wait until it has taken. You agree a stop signal at the start, and we use it whenever you raise a hand." },
  { q: "How much will it cost before I commit?", a: "You get a written plan with a price for every step before anything begins. Prices on this page are starting points, and the plan shows your own number." },
  { q: "Can I book an emergency visit?", a: "Yes. Call 555-0142 before 10:00 and we keep room for same-day pain, chipped teeth and lost fillings." },
  { q: "I am nervous about dentists. Can you help?", a: "Many of our patients are. Tell us when you book and we will give you a longer first visit with nothing done except looking and talking." },
  { q: "Do you offer payment plans?", a: "For aligners and implants we split the fixed price into equal monthly parts with no interest. Check-ups and fillings are paid on the day." },
  { q: "How early should I arrive?", a: "Five minutes is plenty. If it is your first visit, ten, so we can go through your history without hurrying." },
] as const;

export const HOURS = [
  { day: "Monday", open: "08:00", close: "18:00" },
  { day: "Tuesday", open: "08:00", close: "18:00" },
  { day: "Wednesday", open: "08:00", close: "18:00" },
  { day: "Thursday", open: "08:00", close: "20:00" },
  { day: "Friday", open: "08:00", close: "17:00" },
  { day: "Saturday", open: "09:00", close: "13:00" },
  { day: "Sunday", open: null, close: null },
] as const;

export function buildJsonLd(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Dentist" as const,
    name: SITE.name,
    description: SITE.description,
    url: baseUrl,
    telephone: CONTACT.phone,
    email: CONTACT.email,
    priceRange: "$$",
    areaServed: CONTACT.city,
    openingHoursSpecification: HOURS.flatMap((h) =>
      h.open && h.close
        ? [{ "@type": "OpeningHoursSpecification" as const, dayOfWeek: h.day, opens: h.open, closes: h.close }]
        : [],
    ),
  };
}
