import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fingerprint } from "../lib/git";

const root = resolve(import.meta.dirname, "../..");
let probe: string | undefined;
afterEach(() => {
  if (probe) rmSync(probe, { recursive: true, force: true });
  probe = undefined;
});

describe("ART-03 report freshness", () => {
  it("sees uncommitted files in the app folder regardless of the current directory", () => {
    const cwd = process.cwd();
    process.chdir(mkdtempSync(join(tmpdir(), "fp-")));
    try {
      const before = fingerprint("dental");
      probe = mkdtempSync(join(root, "apps", "dental", ".fp-probe-"));
      writeFileSync(join(probe, "x.txt"), "x");
      expect(fingerprint("dental").dirty).toBe(true);
      expect(before.fingerprint).toMatch(/^[0-9a-f]{40}:[0-9a-f]{40}$/);
    } finally {
      process.chdir(cwd);
    }
  });
});
