import { Bento } from "@/components/Bento";
import { Compare } from "@/components/Compare";
import { DemoForm } from "@/components/DemoForm";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Pricing } from "@/components/Pricing";
import { Trusted } from "@/components/Trusted";
import { PLAN_TIERS, priceFor } from "@/lib/pricing";
import { SITE, siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE.name,
  description: SITE.description,
  url: siteUrl().toString(),
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: PLAN_TIERS.flatMap((t) => {
    const p = priceFor(t.name, "monthly");
    return p
      ? [{ "@type": "Offer", name: t.name, price: p.amount.toFixed(2), priceCurrency: "USD", url: `${siteUrl()}#pricing` }]
      : [];
  }),
};

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero />
      <Trusted />
      <Bento />
      <HowItWorks />
      <Pricing />
      <Compare />
      <Faq />
      <DemoForm />
    </main>
  );
}
