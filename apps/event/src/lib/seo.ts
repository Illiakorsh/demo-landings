import { SITE, siteUrl } from "./site";
import { MENTORS, TICKET_LIST } from "./content";

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Course + CourseInstance for the nearest cohort (SEO-05). */
export function courseJsonLd(startMs: number) {
  const url = siteUrl().toString();
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${SITE.name}: build and ship a real project in five days`,
    description: SITE.description,
    url,
    provider: { "@type": "Organization", name: SITE.name, url },
    educationalLevel: "Intermediate",
    inLanguage: "en",
    offers: TICKET_LIST.map((t) => ({
      "@type": "Offer",
      name: t.name,
      price: t.price,
      priceCurrency: "USD",
      url: `${url}#tickets`,
      availability: "https://schema.org/InStock",
    })),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: "PT15H",
      startDate: iso(startMs),
      endDate: iso(startMs + 4 * 86_400_000),
      instructor: MENTORS.map((m) => ({ "@type": "Person", name: m.name })),
      location: { "@type": "VirtualLocation", url },
    },
  };
}

