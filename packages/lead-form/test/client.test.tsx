// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MESSAGES, prefillLead, useLeadForm } from "../src/client";

const okResponse = () => new Response(JSON.stringify({ ok: true }), { status: 200 });

function setup(fetchImpl: (...a: unknown[]) => Promise<Response> = async () => okResponse(), initial = {}) {
  let t = 0;
  const fetchMock = vi.fn(fetchImpl);
  const hook = renderHook(() =>
    useLeadForm("event", {
      initialValues: initial,
      fetch: fetchMock as unknown as typeof fetch,
      now: () => t,
    }),
  );
  const advance = (ms: number) => (t += ms);
  return { ...hook, fetchMock, advance };
}

function fillValid(result: { current: ReturnType<typeof useLeadForm<"event">> }) {
  act(() => {
    result.current.setValue("name", "Ada Lovelace");
    result.current.setValue("email", "ada@acme.dev");
    result.current.setValue("ticket", "Standard");
  });
}

afterEach(() => vi.useRealTimers());

describe("FORM-01 client validation", () => {
  it("shows field errors and does not send invalid data", async () => {
    const { result, fetchMock } = setup();
    await act(() => result.current.submit());
    expect(fetchMock).not.toHaveBeenCalled();
    expect(Object.keys(result.current.errors).sort()).toEqual(["email", "name", "ticket"]);
    expect(result.current.status).toBe("idle");
  });

  it("links an error to its field via aria-describedby", async () => {
    const { result } = setup();
    await act(() => result.current.submit());
    const props = result.current.fieldProps("email");
    expect(props["aria-invalid"]).toBe(true);
    expect(props["aria-describedby"]).toBe(result.current.errorId("email"));
    expect(result.current.fieldProps("promo")["aria-invalid"]).toBe(false);
  });

  it("clears a field error once the field changes", async () => {
    const { result } = setup();
    await act(() => result.current.submit());
    act(() => result.current.setValue("email", "ada@acme.dev"));
    expect(result.current.errors.email).toBeUndefined();
  });

  it("shows server-side field errors", async () => {
    const { result, advance } = setup(
      async () =>
        new Response(JSON.stringify({ ok: false, error: "invalid", message: "x", fieldErrors: { email: "Nope" } }), {
          status: 422,
        }),
    );
    fillValid(result);
    advance(5000);
    await act(() => result.current.submit());
    expect(result.current.errors.email).toBe("Nope");
  });
});

describe("FORM-02 submitting state", () => {
  it("is 'submitting' while the request runs and never sends twice", async () => {
    let release!: (r: Response) => void;
    const { result, fetchMock, advance } = setup(() => new Promise<Response>((r) => (release = r)));
    fillValid(result);
    advance(5000);
    let first!: Promise<void>;
    act(() => {
      first = result.current.submit();
    });
    await waitFor(() => expect(result.current.status).toBe("submitting"));
    await act(async () => {
      void result.current.submit();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => {
      release(okResponse());
      await first;
    });
    expect(result.current.status).toBe("success");
  });

  it("sends honeypot, elapsed time, browser language and page URL", async () => {
    const { result, fetchMock, advance } = setup();
    fillValid(result);
    advance(4200);
    await act(() => result.current.submit());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/lead");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      honeypot: "",
      locale: navigator.language,
      pageUrl: window.location.href,
      fields: { name: "Ada Lovelace", email: "ada@acme.dev", ticket: "Standard" },
    });
    expect(body.elapsedMs).toBeGreaterThanOrEqual(4200);
  });

  it("waits until 3 s have passed since the form appeared before sending", async () => {
    vi.useFakeTimers();
    const { result, fetchMock, advance } = setup();
    fillValid(result);
    advance(1000);
    let p!: Promise<void>;
    act(() => {
      p = result.current.submit();
    });
    expect(result.current.status).toBe("submitting");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1999);
    });
    expect(fetchMock).not.toHaveBeenCalled();
    await act(async () => {
      advance(2000);
      await vi.advanceTimersByTimeAsync(1);
      await p;
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("FORM-03 success", () => {
  it("ends in 'success' after an ok response", async () => {
    const { result, advance } = setup();
    fillValid(result);
    advance(5000);
    await act(() => result.current.submit());
    expect(result.current.status).toBe("success");
  });
});

describe("FORM-04 error and retry", () => {
  it("shows the server message, keeps the values, and retry sends again", async () => {
    let call = 0;
    const { result, fetchMock, advance } = setup(async () =>
      ++call === 1
        ? new Response(JSON.stringify({ ok: false, error: "delivery-failed", message: MESSAGES["delivery-failed"] }), {
            status: 502,
          })
        : okResponse(),
    );
    fillValid(result);
    advance(5000);
    await act(() => result.current.submit());
    expect(result.current.status).toBe("error");
    expect(result.current.errorMessage).toBe(MESSAGES["delivery-failed"]);
    expect(result.current.values).toMatchObject({ name: "Ada Lovelace", email: "ada@acme.dev", ticket: "Standard" });
    await act(() => result.current.retry());
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("success");
  });

  it("shows a friendly message on network failure", async () => {
    const { result, advance } = setup(async () => {
      throw new TypeError("Failed to fetch");
    });
    fillValid(result);
    advance(5000);
    await act(() => result.current.submit());
    expect(result.current.status).toBe("error");
    expect(result.current.errorMessage).toBe(MESSAGES.network);
  });

  it("shows a generic message for a non-JSON error page", async () => {
    const { result, advance } = setup(async () => new Response("<html>502</html>", { status: 502 }));
    fillValid(result);
    advance(5000);
    await act(() => result.current.submit());
    expect(result.current.errorMessage).toBe(MESSAGES["delivery-failed"]);
  });
});

describe("prefill (SAS-03, EVT-02)", () => {
  it("prefillLead() sets values in a mounted form", () => {
    const { result } = setup();
    act(() => prefillLead({ ticket: "Team of 3" }));
    expect(result.current.values.ticket).toBe("Team of 3");
  });

  it("respects initial values", () => {
    const { result } = setup(undefined, { ticket: "Standard" });
    expect(result.current.values.ticket).toBe("Standard");
  });
});

describe("honeypot field (B1)", () => {
  it("uses a non-semantic name browsers will not autofill, and autoComplete off", () => {
    const { result } = setup();
    const p = result.current.honeypotProps;
    const autofillTokens = [
      "website", "url", "email", "name", "phone", "address", "company",
      "tel", "organization", "street", "city", "zip", "postal", "country", "given", "family", "username", "password", "cc-",
    ];
    for (const token of autofillTokens) expect(p.name.toLowerCase(), token).not.toContain(token);
    expect(p.autoComplete).toBe("off");
    expect(p.tabIndex).toBe(-1);
    expect(p["aria-hidden"]).toBe(true);
  });
});

describe("reset (B6)", () => {
  it("resets to the latest initialValues, not a stale first-render closure", () => {
    const t = 0;
    const { result, rerender } = renderHook(
      ({ initial }: { initial: { ticket: string } }) =>
        useLeadForm("event", { initialValues: initial, now: () => t }),
      { initialProps: { initial: { ticket: "Standard" } } },
    );
    rerender({ initial: { ticket: "Team of 3" } });
    act(() => result.current.setValue("ticket", "Live + code review"));
    act(() => result.current.reset());
    expect(result.current.values.ticket).toBe("Team of 3");
  });
});
