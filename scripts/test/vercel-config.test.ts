import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITES } from "../lib/report.ts";

const root = resolve(import.meta.dirname, "../..");

describe("Vercel project config", () => {
  it.each(SITES.map((s) => s.id))("%s runs its functions in Frankfurt, next to the Upstash database", (id) => {
    const config = JSON.parse(readFileSync(resolve(root, "apps", id, "vercel.json"), "utf8"));
    expect(config.regions).toEqual(["fra1"]);
  });
});
