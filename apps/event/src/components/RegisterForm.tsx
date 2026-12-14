"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { TICKETS, useLeadForm } from "@demo/lead-form/client";
import { COHORT_LABEL, TICKET_LIST } from "@/lib/content";
import { useCohort } from "@/lib/use-cohort";

const priceOf = (name: string) => TICKET_LIST.find((t) => t.name === name)?.price;

export function RegisterForm({ startIso }: { startIso: string }) {
  const form = useLeadForm("event");
  const { values, setValue, errors, status, errorMessage, fieldProps, errorId, honeypotProps } = form;
  const { label, started } = useCohort(startIso);
  const doneRef = useRef<HTMLDivElement>(null);
  const sending = status === "submitting";

  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void form.submit();
  }

  if (status === "success") {
    return (
      <div className="form-card done" role="status" tabIndex={-1} ref={doneRef}>
        <h3>You&apos;re on the list</h3>
        {started ? (
          <>
            <p>This cohort has already started. Reload the page for the next start date.</p>
            <p>We will email the joining details to {String(values.email ?? "your inbox")}.</p>
          </>
        ) : (
          <>
            <p>
              {COHORT_LABEL} starts <strong>{label.long}</strong>. Live sessions run 10:00 to 13:00 UTC, Monday to Friday.
            </p>
            <p>We will email the joining details and a calendar file to {String(values.email ?? "your inbox")} two weeks before the start.</p>
          </>
        )}
        <p className="note">This is a demo project, so nothing was charged and no real email will arrive.</p>
      </div>
    );
  }

  const ticketError = errors.ticket;
  return (
    <form className="form-card" {...form.formProps} onSubmit={onSubmit} noValidate aria-busy={sending || undefined}>
      <div className="field">
        <label htmlFor={fieldProps("name").id}>Name</label>
        <input
          {...fieldProps("name")}
          type="text"
          autoComplete="name"
          value={String(values.name ?? "")}
          onChange={(e) => setValue("name", e.target.value)}
          readOnly={sending}
        />
        {errors.name ? (
          <p className="error" role="alert" id={errorId("name")}>
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor={fieldProps("email").id}>Email</label>
        <input
          {...fieldProps("email")}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={String(values.email ?? "")}
          onChange={(e) => setValue("email", e.target.value)}
          readOnly={sending}
        />
        {errors.email ? (
          <p className="error" role="alert" id={errorId("email")}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <fieldset className="field tickets-pick" aria-describedby={ticketError ? errorId("ticket") : undefined} aria-disabled={sending || undefined}>
        <legend>Ticket</legend>
        {TICKETS.map((t) => (
          <label key={t} className="pick">
            <input
              type="radio"
              name="ticket"
              value={t}
              checked={values.ticket === t}
              data-invalid={ticketError ? "true" : undefined}
              aria-describedby={ticketError ? errorId("ticket") : undefined}
              onChange={() => {
                if (!sending) setValue("ticket", t);
              }}
            />
            <span className="pick__name">{t}</span>
            <span className="pick__price">${priceOf(t)}</span>
          </label>
        ))}
        {ticketError ? (
          <p className="error" role="alert" id={errorId("ticket")}>
            {ticketError}
          </p>
        ) : null}
      </fieldset>

      <div className="field">
        <label htmlFor={fieldProps("promo").id}>
          Promo code <span className="muted">(optional)</span>
        </label>
        <input
          {...fieldProps("promo")}
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          value={String(values.promo ?? "")}
          onChange={(e) => setValue("promo", e.target.value)}
          readOnly={sending}
        />
        {errors.promo ? (
          <p className="error" role="alert" id={errorId("promo")}>
            {errors.promo}
          </p>
        ) : null}
      </div>

      <div className="hp" aria-hidden="true">
        <input {...honeypotProps} type="text" />
      </div>

      {status === "error" && errorMessage ? (
        <div className="error-box" role="alert">
          <p>{errorMessage}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void form.retry()}>
            Try again
          </button>
        </div>
      ) : null}

      <p className="note">Demo project: nothing is charged and no real seat is reserved.</p>
      <button type="submit" className="btn btn--block" disabled={!form.ready || sending} aria-busy={sending || undefined}>
        {sending ? <span className="spinner" data-spinner aria-hidden="true" /> : null}
        {sending ? "Sending…" : "Reserve my seat"}
      </button>
    </form>
  );
}
