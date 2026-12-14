"use client";

import type { ReactNode } from "react";
import { prefillLead } from "@demo/lead-form/client";
import type { PlanName } from "@/lib/pricing";

/** Anchor to the demo form that preselects a plan (SAS-03). Works as a plain link without JS. */
export function PlanLink({ plan, className, children }: { plan: PlanName; className?: string; children: ReactNode }) {
  return (
    <a href="#demo" className={className} onClick={() => prefillLead({ plan })}>
      {children}
    </a>
  );
}
