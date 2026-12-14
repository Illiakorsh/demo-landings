import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — Demo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const dir = join(process.cwd(), "src", "assets", "fonts");
  const [serif, sans] = await Promise.all([readFile(join(dir, "CormorantGaramond-SemiBold.ttf")), readFile(join(dir, "Figtree-Medium.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F3EADB", padding: 72, color: "#1F2A24" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Figtree", fontSize: 28, color: "#4F5A52" }}>
          <span>Dental Studio, Port Ellery</span>
          <span style={{ background: "#46594A", color: "#FBF6EC", padding: "10px 24px", borderRadius: 999 }}>Demo</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 96, height: 5, background: "#D2B48A", borderRadius: 3, marginBottom: 36 }} />
          <div style={{ fontFamily: "Cormorant", fontSize: 150, lineHeight: 0.95, letterSpacing: -2 }}>Hollowmere</div>
          <div style={{ fontFamily: "Figtree", fontSize: 36, color: "#4F5A52", marginTop: 28 }}>Gentle dentistry, explained before it begins.</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: serif, weight: 600, style: "normal" },
        { name: "Figtree", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
