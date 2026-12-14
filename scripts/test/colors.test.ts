import { describe, expect, it } from "vitest";
import { captionColor, contrastRatio, parseColor } from "../lib/colors.ts";

describe("cover caption colour", () => {
  it("parses #rgb, #rrggbb and rgb()", () => {
    expect(parseColor("#fc0")).toEqual([255, 204, 0]);
    expect(parseColor("#FFB547")).toEqual([255, 181, 71]);
    expect(parseColor("rgb(70, 89, 74)")).toEqual([70, 89, 74]);
    expect(parseColor("oklch(70% 0.1 200)")).toBeUndefined();
  });

  it("computes WCAG contrast", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
    expect(contrastRatio([255, 204, 0], [255, 255, 255])).toBeLessThan(2);
  });

  it("keeps the accent when it is readable on the background", () => {
    expect(captionColor("#FFB547", "#e8edf4", "#0b0d10")).toBe("#FFB547");
  });

  it("falls back to the text colour when the accent is unreadable (yellow on white)", () => {
    expect(captionColor("#fc0", "#111", "#fff")).toBe("#111");
  });

  it("falls back to the text colour when a colour cannot be parsed", () => {
    expect(captionColor("oklch(70% 0.1 200)", "#111", "#fff")).toBe("#111");
  });
});
