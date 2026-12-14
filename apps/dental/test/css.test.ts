import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("stylesheet hygiene (B4)", () => {
  it("has no unused .kicker class", () => {
    const css = readFileSync(join(__dirname, "../src/app/globals.css"), "utf8");
    expect(css).not.toContain(".kicker");
  });
});
