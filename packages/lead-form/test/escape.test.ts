import { describe, expect, it } from "vitest";
import { truncateEscaped } from "../src/escape";

describe("truncateEscaped surrogate pairs", () => {
  it("never leaves a lone high surrogate when the cut lands inside an emoji", () => {
    // "ab" + 😀 (2 UTF-16 units) + "cd": max 4 -> slice(0,3) ends on the high surrogate.
    const out = truncateEscaped("ab😀cd", 4);
    expect(out).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
    expect(out).toBe("ab…");
    expect(out.length).toBeLessThanOrEqual(4);
  });

  it("keeps a whole emoji when it fits", () => {
    expect(truncateEscaped("ab😀cdef", 5)).toBe("ab😀…");
  });
});
