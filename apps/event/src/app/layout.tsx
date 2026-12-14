import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SITE, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${SITE.name} — Demo`, template: `%s · ${SITE.name} — Demo` },
  description: SITE.description,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer>
          <p>Demo project — {SITE.name} is a fictional company.</p>
        </footer>
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
