"use client";

import { prefillLead } from "@demo/lead-form/client";

/** EVT-02: goes to the form (plain anchor, works without JS) and preselects the ticket. */
export function TicketLink({ ticket, featured }: { ticket: string; featured?: boolean }) {
  return (
    <a
      className={featured ? "btn" : "btn btn--ghost"}
      href="#register"
      onClick={() => prefillLead({ ticket })}
    >
      Choose {ticket}
    </a>
  );
}
