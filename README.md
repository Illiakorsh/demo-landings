# Demo landings

Three landing pages for three fictional businesses, built as portfolio pieces. Each one has its own visual language and a working lead form that sends requests to Telegram, with validation and spam protection.

| | Site | Niche | Live |
|---|---|---|---|
| ![Hollowmere Dental Studio](screenshots/dental-cover.png) | **Hollowmere Dental Studio** | Dental clinic: services, prices, booking form | [hollowmere-dental-demo.vercel.app](https://hollowmere-dental-demo.vercel.app) |
| ![Tracelane](screenshots/saas-cover.png) | **Tracelane** | SaaS product analytics: pricing toggle, comparison table, demo form | [tracelane-demo.vercel.app](https://tracelane-demo.vercel.app) |
| ![Shipwright Sprint](screenshots/event-cover.png) | **Shipwright Sprint** | Five-day online course: live countdown, programme, tickets, registration | [shipwright-sprint-demo.vercel.app](https://shipwright-sprint-demo.vercel.app) |

All companies, people, prices and reviews are made up. Every page says so in the footer and above the form's submit button.

## The sites

### Hollowmere Dental Studio — `apps/dental`

Warm minimalism: cream and sage with a sand accent, Cormorant Garamond with Figtree, large photographs, quiet scroll reveals.

- Services list, approach and team (initials, no faces), "from $…" prices, testimonials, FAQ, contacts with opening hours.
- "Book this" next to a price opens the booking form with that service already chosen.
- Booking form: service, preferred date and time of day, contact details, consent.

| 1440 | 390 |
|---|---|
| ![Dental at 1440px](screenshots/dental-1440.png) | ![Dental at 390px](screenshots/dental-390.png) |

### Tracelane — `apps/saas`

Dark and technical: near-black with a single amber accent, IBM Plex Sans with IBM Plex Mono, tabular numbers. The product dashboard in the hero is built in HTML, CSS and SVG, not an image.

- "Trusted by" wordmarks, a bento grid of features, how it works, pricing, a full comparison table, FAQ.
- Monthly/Yearly pricing toggle (yearly = two months free), fully keyboard operable.
- Every plan button opens the demo form with that plan preselected; "Contact sales" preselects Enterprise.

| 1440 | 390 |
|---|---|
| ![SaaS at 1440px](screenshots/saas-1440.png) | ![SaaS at 390px](screenshots/saas-390.png) |

### Shipwright Sprint — `apps/event`

Bright editorial: white page, black type, saturated yellow, condensed Bricolage Grotesque with Hanken Grotesk.

- Countdown to the next cohort, a plain five-day plan, a running tape you can pause, who it is for, a day-by-day programme, mentors, tickets, FAQ.
- The cohort always starts on the nearest Monday 10:00 UTC (the time the first live session starts) that is at least 21 days away, so the countdown never runs out. The date is computed on the server (revalidated hourly) and rechecked in the browser, without hydration mismatches.
- Choosing a ticket opens the registration form with that ticket selected; success shows the start date.

| 1440 | 390 |
|---|---|
| ![Event at 1440px](screenshots/event-1440.png) | ![Event at 390px](screenshots/event-390.png) |

### Lighthouse

Mobile, median of five runs, from the latest `pnpm test:lh` report:

<!-- lighthouse:start -->
| Site | Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| Hollowmere | `/` | 100 | 100 | 100 | 100 | 1.23 s | 0 | 29 ms |
| Hollowmere | `/privacy` | 100 | 100 | 100 | 100 | 0.76 s | 0 | 4 ms |
| Tracelane | `/` | 100 | 100 | 100 | 100 | 0.91 s | 0 | 3 ms |
| Tracelane | `/privacy` | 100 | 100 | 100 | 100 | 0.76 s | 0 | 2 ms |
| Shipwright Sprint | `/` | 100 | 100 | 100 | 100 | 0.76 s | 0 | 4 ms |
| Shipwright Sprint | `/privacy` | 100 | 100 | 100 | 100 | 0.76 s | 0 | 5 ms |
<!-- lighthouse:end -->

### PageSpeed Insights (production)

Measured on the live sites with [PageSpeed Insights](https://pagespeed.web.dev/) on 15 December 2026, 15:31 (Lighthouse 13.8.0), home page. Scores are Performance / Accessibility / Best practices / SEO.

| Site | Mobile | Desktop |
|---|---|---|
| [Hollowmere Dental Studio](https://hollowmere-dental-demo.vercel.app) | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| [Tracelane](https://tracelane-demo.vercel.app) | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| [Shipwright Sprint](https://shipwright-sprint-demo.vercel.app) | 100 / 100 / 96 / 100 | 100 / 100 / 100 / 100 |

The local Lighthouse runs above and three runs against the live Shipwright Sprint site all give Best practices 100, so the 96 on PSI mobile could not be reproduced outside PSI.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4 with each site's own design tokens
- `next/font` (self-hosted Google Fonts), `next/image`, `next/og` for Open Graph images
- zod for validation, Upstash Redis for rate limiting, the Telegram Bot API for delivery
- Vercel Web Analytics (cookieless page views, only on Vercel)
- pnpm workspaces and Turborepo, Node 24
- Vitest, Testing Library, Playwright, axe-core, Lighthouse

## Architecture

```
apps/
  dental/   Hollowmere Dental Studio   (port 3101)
  saas/     Tracelane                  (port 3102)
  event/    Shipwright Sprint          (port 3103)
packages/
  lead-form/  schemas, Telegram message, spam and rate-limit checks, API handler, React hook
  testing/    shared Playwright config, smoke and quality suites
  config/     TypeScript and ESLint presets
scripts/      Lighthouse runner, screenshots, covers, Telegram smoke test
```

Each app is a separate Next.js project and a separate Vercel project. Everything they share lives in `packages/`.

### How a lead travels

1. The form (`useLeadForm` from `@demo/lead-form/client`) validates with the same zod schema the server uses and shows errors next to the fields. While sending, the button is disabled and shows a spinner; a second click does not send twice.
2. It posts JSON to the site's `/api/lead` route with a hidden honeypot field and the time since the form appeared.
3. `createLeadHandler` (`@demo/lead-form/server`) rejects in this order: wrong method, bodies over 16 KB, invalid JSON, a filled honeypot (answered with a fake success), submissions faster than 3 seconds, schema errors (422 with field messages), and more than 5 requests per IP in 10 minutes (429). The rate limit uses Upstash Redis and falls back to memory if Redis is slow or down.
4. The message is formatted as Telegram HTML with every value escaped, a `[Dental]`, `[SaaS]` or `[Event]` prefix, the UTC time, the page URL, the browser language and the visitor's country. It is trimmed to Telegram's 4096-character limit without breaking an HTML entity.
5. It is sent with an 8-second timeout. If Telegram fails, the visitor sees a clear error with "Try again", and what they typed stays in the form. The bot token is never logged.

**Demo behaviour: the 3-second wait.** The server treats a form sent less than 3 seconds after it appeared as a bot. If a visitor is faster than that, the form simply shows its spinner until the 3 seconds have passed and then sends, so a real person never sees a "too fast" error. It is a light filter for a demo, not real bot protection: a script can report any timing it likes. The honeypot and the rate limit are the other two layers.

Without Telegram keys outside production, the form still shows success and the server logs `Telegram not configured`, so previews work without secrets. A production build (`VERCEL_ENV=production`) fails if any of the four variables is missing.

## Running locally

Requirements: Node 24 and pnpm 10 (pnpm downloads the pinned Node 24 by itself).

```bash
pnpm install
pnpm dev                                # all three sites, ports 3101–3103
pnpm --filter @demo/dental dev          # just one
```

To make the forms deliver to Telegram, copy `.env.example` to `apps/<site>/.env.local` and fill it in:

| Variable | Needed | What it is |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | production | Token from @BotFather |
| `TELEGRAM_CHAT_ID` | production | Chat that receives the leads |
| `UPSTASH_REDIS_REST_URL` | production | Upstash Redis REST URL (free tier is enough) |
| `UPSTASH_REDIS_REST_TOKEN` | production | Upstash Redis REST token |

`pnpm smoke:telegram` sends one test message per site using a root `.env.local`, to check the bot and chat before deploying.

## Tests

```bash
pnpm test           # unit tests + Playwright e2e (Chromium desktop 1440 and mobile 390)
pnpm test:webkit    # the same e2e suites in WebKit (desktop and iPhone)
pnpm test:lh        # Lighthouse mobile, median of 5, fails below 95 in any category
pnpm lint && pnpm typecheck
```

- **Unit (Vitest):** schemas, message formatting and escaping, spam and rate-limit rules, the API handler with a fake Telegram, the production env check, the form hook, pricing math, the cohort date rule, and the scripts' report logic.
- **End to end (Playwright):** each site's sections and interactions, and the form's success, field errors, server error and retry, with `/api/lead` intercepted.
- **Shared quality suite** (`packages/testing`), run against every site:
  - no horizontal scroll from 360 to 1920 px;
  - axe with no serious or critical issues on `/`, `/privacy` and the 404 page;
  - keyboard reaches the form with a visible focus ring;
  - reduced motion stops the animations;
  - titles, descriptions and canonical URLs;
  - a 1200×630 Open Graph image, sitemap, robots and manifest;
  - JSON-LD;
  - no secrets in the client bundle;
  - no analytics requests outside Vercel.
- **Lighthouse:** Performance, Accessibility, Best Practices and SEO must each be at least 95 on `/` and `/privacy`, with LCP under 2.5 s, CLS under 0.1 and TBT under 200 ms.

GitHub Actions runs lint, typecheck and the tests on every push and pull request, and Lighthouse as a separate job.

`pnpm screenshots` and `pnpm covers` produce the images in `screenshots/`. Covers refuse to build unless the latest Lighthouse report matches the current code and every score is at least 95; the score on each cover comes from that report.

## Deploying to Vercel

Create one Vercel project per app, all from this repository:

1. Import the repository and set **Root Directory** to `apps/dental`, `apps/saas` or `apps/event`. Vercel detects Next.js, pnpm and Turborepo.
   Each app has a `vercel.json` that pins its functions to Frankfurt (`fra1`); keep the Upstash database in the same region (`eu-central-1`).
2. Add the four environment variables above for Production (and Preview, if previews should deliver too).
3. Deploy. The production build stops with a clear message if a variable is missing.
4. In the project's **Analytics** tab, enable Web Analytics. It counts page views without cookies; the free Hobby plan includes 50,000 events a month.

The canonical URLs, sitemap and Open Graph links use `VERCEL_PROJECT_PRODUCTION_URL`, so they point at the `*.vercel.app` domain without extra setup.

## Notes

- This is a demo. The companies, people, addresses (Port Ellery is not a real town), phone numbers (555-01xx) and emails (`example.com`) are fictional.
- Dental photographs are from Unsplash under the Unsplash License; see [`apps/dental/CREDITS.md`](apps/dental/CREDITS.md). No faces are shown; mentors and staff appear as initials.
- Fonts are from Google Fonts under the SIL Open Font License.
- The event site's Open Graph image uses a copy of [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) Bold, © 2022 The Bricolage Grotesque Project Authors, under the SIL Open Font License 1.1; the licence text is next to the font in [`apps/event/src/assets/fonts/`](apps/event/src/assets/fonts/BricolageGrotesque-OFL.txt).

## License

All rights reserved. The code is published for viewing as part of a portfolio.

Need a site like this? → [Upwork](https://www.upwork.com/freelancers/~0145c959fab1128765) · [Contra](https://contra.com/illia_korshunov_zzg8egdy)
