import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import type { SiteId } from "./report.ts";

const repoRoot = resolve(import.meta.dirname, "../..");
const git = (args: string[]) => execFileSync("git", args, { encoding: "utf8", cwd: repoRoot }).trim();

/** Identity of the code a site is built from: its app folder + shared packages. */
export function fingerprint(id: SiteId): { fingerprint: string; dirty: boolean } {
  const paths = [`apps/${id}`, "packages"];
  const trees = paths.map((p) => git(["rev-parse", `HEAD:${p}`]));
  const dirty = git(["status", "--porcelain", "--untracked-files=all", "--", ...paths]) !== "";
  return { fingerprint: trees.join(":"), dirty };
}
