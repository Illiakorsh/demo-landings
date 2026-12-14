import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE, siteUrl } from "@/lib/site";
import "./globals.css";

const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${SITE.name} — Demo`, template: `%s · ${SITE.name} — Demo` },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — Demo`,
    description: SITE.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: `${SITE.name} — Demo`, description: SITE.description },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0d0f12", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <div className="wrap foot">
            <p>Demo project — {SITE.name} is a fictional company.</p>
            <p className="foot-meta">
              {SITE.name} Ltd, 14 Quay Street, Port Ellery · <a href="mailto:hello@example.com">hello@example.com</a> ·{" "}
              <Link href="/privacy">Privacy</Link>
            </p>
          </div>
        </footer>
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
