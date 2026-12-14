"use client";

import { localToday, pastDateErrors } from "./dates";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { MESSAGES, type LeadResponse } from "./protocol";
import { parseLead, type FieldErrors, type LeadFields } from "./schemas";
import type { SiteId } from "./sites";
import { MIN_FILL_MS } from "./spam";

export { MESSAGES } from "./protocol";
export * from "./schemas";
export * from "./sites";

export type FieldName<S extends SiteId> = Extract<keyof LeadFields[S], string>;
export type FieldValue = string | boolean;
export type FormValues<S extends SiteId> = Partial<Record<FieldName<S>, FieldValue>>;
export type FormStatus = "idle" | "submitting" | "success" | "error";

const PREFILL_EVENT = "lead:prefill";

/** Fill fields of the mounted lead form from anywhere (e.g. a pricing card). */
export function prefillLead(values: Record<string, FieldValue>): void {
  window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: values }));
}

interface Options<S extends SiteId> {
  initialValues?: FormValues<S>;
  endpoint?: string;
  fetch?: typeof fetch;
  /** ms clock; defaults to performance.now(). */
  now?: () => number;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useLeadForm<S extends SiteId>(site: S, options: Options<S> = {}) {
  const { initialValues = {} as FormValues<S>, endpoint = "/api/lead" } = options;
  const initialRef = useRef(initialValues);
  initialRef.current = initialValues;
  const fetchRef = useRef(options.fetch);
  const nowRef = useRef(options.now ?? (() => performance.now()));
  const mountedAt = useRef<number | null>(null);
  const inFlight = useRef(false);
  const idBase = useId();

  const [values, setValues] = useState<FormValues<S>>(initialValues);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  // Bumped whenever a submit is rejected by field errors (client or server) so focus can follow.
  const [invalidTick, setInvalidTick] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // False in the server HTML and until the page is interactive: keep the submit button disabled meanwhile.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (invalidTick === 0) return;
    // Radio groups have no valid aria-invalid, so their inputs carry data-invalid instead.
    document
      .getElementById(`${idBase}-form`)
      ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')
      ?.focus();
  }, [invalidTick, idBase]);

  // A visitor on a slow connection can type before the scripts arrive. React does not report that
  // input, so read it from the fields once, or the form would call filled fields empty.
  useEffect(() => {
    const typed: Record<string, FieldValue> = {};
    const fields = document
      .getElementById(`${idBase}-form`)
      ?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input[name], select[name], textarea[name]");
    for (const el of fields ?? []) {
      if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
        if (el.checked && !el.defaultChecked) typed[el.name] = el.type === "checkbox" ? true : el.value;
      } else if (el.name === "hp_extra") {
        if (el.value) setHoneypot(el.value);
      } else if (el.value && el.value !== String((valuesRef.current as Record<string, FieldValue>)[el.name] ?? "")) {
        typed[el.name] = el.value;
      }
    }
    if (Object.keys(typed).length > 0) setValues((v) => ({ ...v, ...typed }));
    setReady(true);
  }, [idBase]);

  useEffect(() => {
    mountedAt.current ??= nowRef.current();
    const onPrefill = (e: Event) => {
      const detail = (e as CustomEvent<Record<string, FieldValue>>).detail;
      setValues((v) => ({ ...v, ...detail }));
      setErrors((errs) => {
        const next = { ...errs };
        for (const k of Object.keys(detail)) delete next[k];
        return next;
      });
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  const setValue = useCallback((name: FieldName<S>, value: FieldValue) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((errs) => {
      if (!(name in errs)) return errs;
      const next = { ...errs };
      delete next[name];
      return next;
    });
  }, []);

  const send = useCallback(async () => {
    if (inFlight.current) return;
    const check = parseLead(site, valuesRef.current);
    const invalid = check.ok ? pastDateErrors(check.data, localToday(new Date())) : check.fieldErrors;
    if (invalid) {
      setErrors(invalid);
      setInvalidTick((n) => n + 1);
      return;
    }
    inFlight.current = true;
    setErrors({});
    setErrorMessage(null);
    setStatus("submitting");
    try {
      const start = mountedAt.current ?? nowRef.current();
      const wait = MIN_FILL_MS - (nowRef.current() - start);
      if (wait > 0) await sleep(wait);
      const elapsedMs = Math.max(Math.round(nowRef.current() - start), MIN_FILL_MS);

      let res: Response;
      try {
        res = await (fetchRef.current ?? fetch)(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            fields: valuesRef.current,
            honeypot,
            elapsedMs,
            locale: navigator.language,
            pageUrl: window.location.href,
          }),
        });
      } catch {
        setErrorMessage(MESSAGES.network);
        setStatus("error");
        return;
      }

      let data: LeadResponse | null = null;
      try {
        data = (await res.json()) as LeadResponse;
      } catch {
        data = null;
      }
      if (res.ok && data?.ok) {
        setStatus("success");
        return;
      }
      if (data && !data.ok && data.fieldErrors) {
        setErrors(data.fieldErrors);
        setStatus("idle");
        setInvalidTick((n) => n + 1);
        return;
      }
      setErrorMessage(data && !data.ok && data.message ? data.message : MESSAGES["delivery-failed"]);
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [endpoint, honeypot, site]);

  const errorId = useCallback((name: string) => `${idBase}-${name}-error`, [idBase]);
  const inputId = useCallback((name: string) => `${idBase}-${name}`, [idBase]);

  const fieldProps = useCallback(
    (name: FieldName<S>) => ({
      id: inputId(name),
      name,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? errorId(name) : undefined,
    }),
    [errorId, errors, inputId],
  );

  /** Spread on a visually hidden input. Humans never see or fill it. */
  const honeypotProps = {
    name: "hp_extra",
    tabIndex: -1,
    autoComplete: "off",
    "aria-hidden": true,
    value: honeypot,
    onChange: (e: { target: { value: string } }) => setHoneypot(e.target.value),
  } as const;

  const reset = useCallback(() => {
    setValues(initialRef.current);
    setErrors({});
    setErrorMessage(null);
    setStatus("idle");
    setHoneypot("");
  }, []);

  return {
    values,
    setValue,
    errors,
    status,
    ready,
    errorMessage,
    submit: send,
    retry: send,
    reset,
    fieldProps,
    inputId,
    errorId,
    honeypotProps,
    /** Spread on the <form>: after a rejected submit the first invalid field inside it gets focus. */
    formProps: { id: `${idBase}-form`, method: "post" as const },
  };
}
export { localToday } from "./dates";
