/** All page copy lives here so the page stays readable and the schema/JSON-LD can reuse it. */
import type { TICKETS } from "@demo/lead-form";

export const COHORT_LABEL = "Cohort 07";

export interface Ticket {
  name: (typeof TICKETS)[number];
  price: number;
  blurb: string;
  includes: string[];
  featured?: boolean;
}

export const TICKET_LIST: Ticket[] = [
  {
    name: "Standard",
    price: 249,
    blurb: "The full week, live. You build, mentors answer questions in the open sessions.",
    includes: ["Live sessions Monday to Friday", "Recordings kept for 12 months", "Community channel", "A demo slot on Friday"],
  },
  {
    name: "Live + code review",
    price: 449,
    blurb: "Everything in Standard, plus a mentor reading your code before you ship it.",
    includes: ["Two pull request reviews from a mentor", "A 30-minute one-to-one on Wednesday", "Written feedback after demo day", "Everything in Standard"],
    featured: true,
  },
  {
    name: "Team of 3",
    price: 649,
    blurb: "Three colleagues, one shared project, the same review as the Live + code review ticket.",
    includes: ["Three seats with code review", "One shared project, one repo", "Team scoping call on Monday", "About $216 per seat"],
  },
];

export const WEEK = [
  { day: "Mon", title: "Plan", text: "Pick a project idea, scope it with a mentor, set up the repo." },
  { day: "Tue", title: "Build", text: "Live session at 10:00 UTC, then build the core feature." },
  { day: "Wed", title: "Review", text: "Pull requests reviewed live; Live + code review tickets get written reviews." },
  { day: "Thu", title: "Deploy", text: "Ship it to a public URL and fix what breaks." },
  { day: "Fri", title: "Demo day", text: "Show the project live to the group and the mentors.", highlight: true },
] as const;

export const PROGRAMME = [
  {
    day: "Monday",
    title: "Plan",
    time: "10:00–13:00 UTC live",
    points: ["Kick-off and how the week runs", "Scope your idea with a mentor until it fits in four days", "Create the repo, the first commit and a build that passes"],
    leave: "A one-page scope and a repo that builds",
  },
  {
    day: "Tuesday",
    title: "Build",
    time: "10:00–13:00 UTC live",
    points: ["Live walkthrough of a thin vertical slice", "Build the core feature while mentors take questions", "Open your first pull request by the evening"],
    leave: "One feature that works end to end",
  },
  {
    day: "Wednesday",
    title: "Review",
    time: "10:00–13:00 UTC live",
    points: ["How to read and answer a code review", "Mentors review pull requests live in the open session", "Fix, push and merge what was flagged"],
    leave: "A reviewed pull request, merged",
  },
  {
    day: "Thursday",
    title: "Deploy",
    time: "10:00–13:00 UTC live",
    points: ["Deploy to a public URL with a real database", "Add logs, an error page and a basic test", "Write the short README your demo will follow"],
    leave: "A live link you can send to anyone",
  },
  {
    day: "Friday",
    title: "Demo day",
    time: "10:00–13:00 UTC live",
    points: ["Seven minutes each: show it, then take two questions", "Mentors comment live and in writing", "Pick what to improve next"],
    leave: "A shipped project and written feedback",
    highlight: true,
  },
] as const;

export const FIT = [
  "You write code at work or in your own time and want to finish something instead of starting another tutorial.",
  "You can build a small web app in at least one language and want a mentor to read your code.",
  "You have five mornings free and two or three more hours a day to build.",
  "You want a project you can put in front of a hiring manager.",
];
export const NOT_FIT = [
  "You have never written code. The week moves fast and assumes you can already build small things.",
  "You want a certificate. There is none, only the project you ship.",
  "You cannot be online between 10:00 and 13:00 UTC. Recordings help, but the review is live.",
];

export const MENTORS = [
  { name: "Odalys Marchetti", initials: "OM", role: "Staff engineer, web platforms", text: "Reviews pull requests the way she wished hers had been reviewed: specific, kind, short." },
  { name: "Keiji Ravenscroft", initials: "KR", role: "Engineering manager, delivery", text: "Runs the Monday scoping. Good at cutting a plan down until it fits in four days." },
  { name: "Noor Halvorsen", initials: "NH", role: "Senior engineer, reliability", text: "Owns Thursday. Deploys, logs, and the thing that always breaks on the first release." },
  { name: "Bastien Okafor", initials: "BO", role: "Frontend lead, design systems", text: "Helps with the interface, the accessibility pass and the Friday demo script." },
] as const;

export const FAQ = [
  {
    q: "How much time does it take each day?",
    a: "Three hours live, from 10:00 to 13:00 UTC, plus two to three hours of your own build time. Most people work in the afternoon or evening.",
  },
  {
    q: "What if I miss a session?",
    a: "Every session is recorded and posted within the hour, and you keep access for 12 months. Reviews and demo day are live, so tell us early if you cannot attend those.",
  },
  {
    q: "Which language or stack do I use?",
    a: "Your choice. Mentors are strongest in TypeScript, Python and Go, and will say so honestly if your stack is outside their daily work.",
  },
  {
    q: "Can I get my money back?",
    a: "Yes. Full refund up to seven days before the cohort starts, no questions. After that you can move to the next cohort once.",
  },
  {
    q: "Is there a certificate?",
    a: "No. You leave with a project running at a public URL; the Live + code review ticket adds written feedback after demo day.",
  },
  {
    q: "Can my company pay by invoice?",
    a: "Yes. Pick the Team of 3 ticket or write to crew@example.com and we will send an invoice.",
  },
] as const;

export const TAPE_BLACK = ["Seats capped at 40", "Recordings kept for 12 months", "Team of 3 for $649", "Async-friendly afternoons"];
export const TAPE_YELLOW = ["Live sessions every morning", "Mentor code review with the Live + code review ticket", "Deploy by Thursday", "Demo day on Friday"];

export const NAV = [
  { href: "/#programme", label: "Programme" },
  { href: "/#mentors", label: "Mentors" },
  { href: "/#tickets", label: "Tickets" },
  { href: "/#faq", label: "FAQ" },
];
