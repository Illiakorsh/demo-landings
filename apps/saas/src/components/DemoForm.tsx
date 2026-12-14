"use client";

import { useEffect, useRef } from "react";
import { PLANS, TEAM_SIZES, useLeadForm } from "@demo/lead-form/client";
import { Reveal } from "./Reveal";


export function DemoForm() {
  const lead = useLeadForm("saas", { initialValues: { plan: "Team" } });
  const { values, errors, status, fieldProps, setValue, errorId, inputId } = lead;
  const sending = status === "submitting";
  const successRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);
  const firstName = String(values.name ?? "").trim().split(/\s+/)[0] ?? "";

  const err = (name: "email" | "name" | "teamSize" | "plan" | "message") =>
    errors[name] ? (
      <p className="err" id={errorId(name)} role="alert">
        {errors[name]}
      </p>
    ) : null;

  return (
    <section id="demo" className="section demo" aria-labelledby="demo-title">
      <div className="wrap demo-grid">
        <Reveal className="sec-head">
          <h2 id="demo-title">Book a demo.</h2>
          <p>Thirty minutes with someone who has set this up before. Bring a funnel you care about and we will build it live.</p>
          <ul className="plain demo-facts">
            <li><span className="num dim">30 min</span> Screen share, no slides</li>
            <li><span className="num dim">1 day</span> Typical time to reply</li>
            <li><span className="num dim">0 $</span> No card, no trial clock</li>
          </ul>
          <p className="contact">
            Prefer email? <a href="mailto:hello@example.com">hello@example.com</a> or call <a href="tel:+15550142">555-0142</a>.
          </p>
        </Reveal>

        <form
          noValidate
          {...lead.formProps}
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            void lead.submit();
          }}
        >
          {status === "success" ? (
            <div role="status" className="success" tabIndex={-1} ref={successRef}>
              <h3>Thanks, {firstName}.</h3>
              <p>
                We will email {String(values.email ?? "")} within one business day to find a time. This is a demo, so a real person at the
                portfolio owner will see it, not a sales team.
              </p>
              <button type="button" className="btn btn-ghost" onClick={lead.reset}>
                Send another
              </button>
            </div>
          ) : (
            <>
              <div className="field">
                <label htmlFor={inputId("email")}>Work email</label>
                <input
                  {...fieldProps("email")}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={String(values.email ?? "")}
                  onChange={(e) => setValue("email", e.target.value)}
                />
                {err("email")}
              </div>
              <div className="field">
                <label htmlFor={inputId("name")}>Your name</label>
                <input
                  {...fieldProps("name")}
                  type="text"
                  autoComplete="name"
                  value={String(values.name ?? "")}
                  onChange={(e) => setValue("name", e.target.value)}
                />
                {err("name")}
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor={inputId("teamSize")}>Team size</label>
                  <select {...fieldProps("teamSize")} value={String(values.teamSize ?? "")} onChange={(e) => setValue("teamSize", e.target.value)}>
                    <option value="">Choose…</option>
                    {TEAM_SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {err("teamSize")}
                </div>
                <div className="field">
                  <label htmlFor={inputId("plan")}>Plan</label>
                  <select {...fieldProps("plan")} value={String(values.plan ?? "")} onChange={(e) => setValue("plan", e.target.value)}>
                    <option value="">Choose…</option>
                    {PLANS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  {err("plan")}
                </div>
              </div>
              <div className="field">
                <label htmlFor={inputId("message")}>Message (optional)</label>
                <textarea
                  {...fieldProps("message")}
                  rows={4}
                  value={String(values.message ?? "")}
                  onChange={(e) => setValue("message", e.target.value)}
                />
                {err("message")}
              </div>

              <input {...lead.honeypotProps} type="text" className="hp" />

              {status === "error" ? (
                <div role="alert" className="alert">
                  <p>{lead.errorMessage}</p>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void lead.retry()}>
                    Try again
                  </button>
                </div>
              ) : null}

              <p className="demo-mark">Demo project: nothing here is a real order or a real company.</p>
              <button type="submit" className="btn btn-primary submit" disabled={sending} aria-busy={sending}>
                Book a demo
                {sending ? <span className="spinner" aria-hidden="true" /> : null}
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
