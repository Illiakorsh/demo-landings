import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = readFileSync(join(__dirname, "../src/app/opengraph-image.tsx"), "utf8");

describe("SEO-03 Open Graph image", () => {
  it("carries a visible 'Demo project' mark, as the other two sites do", () => {
    expect(src).toContain("Demo project");
  });

  it("uses only local fonts (never fetched at runtime)", () => {
    expect(src).not.toMatch(/https?:\/\//);
    expect(src).toContain("readFile");
  });
});
