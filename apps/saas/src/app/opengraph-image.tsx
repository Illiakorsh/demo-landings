import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: know which release moved the numbers`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0d0f12", color: "#eceef1", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 600 }}>
          <svg width="48" height="48" viewBox="0 0 24 24">
            <rect x="2" y="2" width="20" height="20" rx="5" fill="#ffb547" />
            <path d="M6 15.5 10 11l3 3 5-6" fill="none" stroke="#1a1204" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {SITE.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 80, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900, display: "flex" }}>Know which release moved the numbers.</div>
          <svg width="1056" height="120" viewBox="0 0 1056 120">
            <line x1="560" x2="560" y1="0" y2="120" stroke="#9aa3ae" strokeWidth="2" strokeDasharray="4 6" />
            <path d="M0 96 L90 88 L180 92 L270 76 L360 82 L450 70 L540 74 L630 50 L720 56 L810 36 L900 26 L1056 10" fill="none" stroke="#ffb547" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#9aa3ae" }}>
          <span>Product analytics, lined up with your releases</span>
          <span>Demo project</span>
        </div>
      </div>
    ),
    size,
  );
}
