"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { DENTAL_SERVICES, localToday, TIMES_OF_DAY, useLeadForm } from "@demo/lead-form/client";

const noSubscription = () => () => {};

export function BookingForm() {
  const f = useLeadForm("dental");
  const { values, setValue, errors, status, errorMessage, fieldProps, errorId, honeypotProps } = f;
  const successRef = useRef<HTMLDivElement>(null);
  const sending = status === "submitting";
  // Empty in the built HTML: the page is made ahead of time, and "today" belongs to the visitor.
  const today = useSyncExternalStore(noSubscription, () => localToday(new Date()), () => undefined);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  if (status === "success") {
    const first = typeof values.name === "string" ? values.name.trim().split(/\s+/)[0] : "";
    return (
      <div className="success" role="status" tabIndex={-1} ref={successRef}>
        <h3>Thank you{first ? `, ${first}` : ""}. Your request is in.</h3>
        <p>
          We will call you within one working day to confirm a time. Because this is a demo, nobody will actually phone you.
        </p>
        <button type="button" className="btn btn-ghost" onClick={f.reset}>
          Send another request
        </button>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? (
      <p className="field-error" id={errorId(name)} role="alert">
        {errors[name]}
      </p>
    ) : null;
  const text = (name: "name" | "phone" | "email" | "preferredDate" | "comment") => (values[name] as string | undefined) ?? "";

  return (
    <form
      className="form"
      {...f.formProps}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void f.submit();
      }}
    >
      <div className="field-row">
        <div className="field">
          <label htmlFor={f.inputId("name")}>Your name</label>
          <input {...fieldProps("name")} type="text" autoComplete="name" value={text("name")} onChange={(e) => setValue("name", e.target.value)} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor={f.inputId("phone")}>Phone</label>
          <input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel" value={text("phone")} onChange={(e) => setValue("phone", e.target.value)} />
          {err("phone")}
        </div>
      </div>

      <div className="field">
        <label htmlFor={f.inputId("service")}>What would you like to book?</label>
        <select {...fieldProps("service")} value={(values.service as string | undefined) ?? ""} onChange={(e) => setValue("service", e.target.value)}>
          <option value="">Choose a service</option>
          {DENTAL_SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {err("service")}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor={f.inputId("preferredDate")}>
            Preferred date <span className="opt">(optional)</span>
          </label>
          <input {...fieldProps("preferredDate")} type="date" min={today} value={text("preferredDate")} onChange={(e) => setValue("preferredDate", e.target.value)} />
          {err("preferredDate")}
        </div>
        <fieldset aria-describedby={errors.timeOfDay ? errorId("timeOfDay") : undefined}>
          <legend>
            Time of day <span className="opt">(optional)</span>
          </legend>
          <div className="pills">
            {(["", ...TIMES_OF_DAY] as const).map((t) => (
              <label key={t || "any"}>
                <input
                  type="radio"
                  name="timeOfDay"
                  value={t}
                  checked={((values.timeOfDay as string | undefined) ?? "") === t}
                  onChange={() => setValue("timeOfDay", t)}
                />
                <span>{t || "Any"}</span>
              </label>
            ))}
          </div>
          {err("timeOfDay")}
        </fieldset>
      </div>

      <div className="field">
        <label htmlFor={f.inputId("email")}>
          Email <span className="opt">(optional)</span>
        </label>
        <input {...fieldProps("email")} type="email" autoComplete="email" value={text("email")} onChange={(e) => setValue("email", e.target.value)} />
        {err("email")}
      </div>

      <div className="field">
        <label htmlFor={f.inputId("comment")}>
          Anything we should know? <span className="opt">(optional)</span>
        </label>
        <textarea {...fieldProps("comment")} rows={3} value={text("comment")} onChange={(e) => setValue("comment", e.target.value)} />
        {err("comment")}
      </div>

      <div className="field">
        <label className="check" htmlFor={f.inputId("consent")}>
          <input
            {...fieldProps("consent")}
            type="checkbox"
            checked={values.consent === true}
            onChange={(e) => setValue("consent", e.target.checked)}
          />
          <span>I agree to be contacted about this request.</span>
        </label>
        {err("consent")}
      </div>

      <div className="hp" aria-hidden="true">
        <label>
          Leave this field empty
          <input type="text" {...honeypotProps} />
        </label>
      </div>

      {status === "error" && (
        <div className="alert" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-primary" onClick={() => void f.retry()}>
            Try again
          </button>
        </div>
      )}

      <p className="demo-note">Demo project: nothing you enter here is used for real appointments.</p>
      <button type="submit" className="btn btn-primary" disabled={!f.ready || sending} aria-busy={sending}>
        {sending ? (
          <>
            <span className="spinner" data-spinner aria-hidden="true" />
            Sending
          </>
        ) : (
          "Request a visit"
        )}
      </button>
    </form>
  );
}
