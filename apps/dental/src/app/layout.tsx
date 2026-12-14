import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { Nav } from "@/components/Nav";
import { RevealObserver } from "@/components/RevealObserver";
import { SITE, siteUrl } from "@/lib/site";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const body = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${SITE.name} — Demo`, template: `%s · ${SITE.name} — Demo` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F3EADB" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        {children}
        <footer className="site-footer">
          <div className="wrap">
            <p>Demo project — {SITE.name} is a fictional company.</p>
            <p>
              <Link href="/privacy">Privacy</Link>
            </p>
          </div>
        </footer>
        <RevealObserver />
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
