"use client";

import { prefillLead } from "@demo/lead-form/client";

/** Jumps to the booking form with the chosen service already selected. */
export function BookLink({ service, className }: { service: string; className?: string }) {
  return (
    <a
      href="#book"
      className={className}
      onClick={() => prefillLead({ service })}
    >
      Book this<span className="sr-only"> {service.toLowerCase()}</span>
    </a>
  );
}
