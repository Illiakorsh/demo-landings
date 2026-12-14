import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: build and ship a real project in five days`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#111111", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 800 }}>
          <div style={{ width: 52, height: 52, borderRadius: 10, background: "#FFCC00", display: "flex" }} />
          {SITE.name}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 108, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3 }}>
          <span style={{ marginRight: 28 }}>Build and ship a real project in</span>
          <span style={{ background: "#FFCC00", padding: "0 16px" }}>five days</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, borderTop: "4px solid #111", paddingTop: 24 }}>
          <span>Live online build week for working developers</span>
          <span style={{ fontWeight: 800 }}>From $249</span>
        </div>
      </div>
    ),
    size,
  );
}
