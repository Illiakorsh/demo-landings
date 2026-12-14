import { createLeadHandler } from "@demo/lead-form/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handle = createLeadHandler({ site: "dental" });

export function POST(req: Request) {
  return handle(req);
}
