import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fireCalculatorCompletedWebhook,
  fireCalculatorViewedWebhook,
  fireBreakdownRequestedWebhook,
} from "./webhook";
import type {
  CalculatorCompletedPayload,
  CalculatorViewedPayload,
} from "./types";

function samplePayload(): CalculatorCompletedPayload {
  return {
    mode: "paid",
    timestamp: new Date().toISOString(),
    email: "test@example.com",
    headcount: 45,
    state: "CA",
    multiState: false,
    industry: "professional_services",
    roleLevel: "generalist",
    baseSalary: 83846.5,
    totalYearOneCost: 163004.75,
    totalMonthlyCost: 13583.73,
    verdict: "outsource_favored",
    speedToLead: { enabled: true, smsOptIn: false },
  };
}

describe("fireCalculatorCompletedWebhook", () => {
  const originalUrl = process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL = originalUrl;
  });

  it("logs and returns sent:false when no webhook URL is configured", async () => {
    delete process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;
    const result = await fireCalculatorCompletedWebhook(samplePayload());
    expect(result.sent).toBe(false);
    expect(result.reason).toBe("webhook_url_not_configured");
  });

  it("POSTs the payload as JSON to the configured test endpoint", async () => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL =
      "https://example.test/webhook";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const payload = samplePayload();
    const result = await fireCalculatorCompletedWebhook(payload);

    expect(result.sent).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("expected fetch to have been called");
    const [url, options] = call;
    expect(url).toBe("https://example.test/webhook");
    expect(options.method).toBe("POST");
    const body = JSON.parse(options.body);
    expect(body.event).toBe("calculator_completed");
    expect(body.email).toBe(payload.email);
    expect(body.totalYearOneCost).toBe(payload.totalYearOneCost);
  });

  it("returns sent:false on a network error without throwing", async () => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL =
      "https://example.test/webhook";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down")),
    );
    const result = await fireCalculatorCompletedWebhook(samplePayload());
    expect(result.sent).toBe(false);
    expect(result.reason).toBe("network_error");
  });
});

describe("fireCalculatorViewedWebhook", () => {
  const originalUrl = process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL = originalUrl;
  });

  function sampleViewed(): CalculatorViewedPayload {
    return {
      mode: "email",
      timestamp: new Date().toISOString(),
      company: "Acme Law Group",
      name: "Dana Lee",
      linkedinUrl: "https://linkedin.com/in/danalee",
      industry: "legal",
      state: "CA",
      size: 45,
      role: "generalist",
      autoRan: true,
    };
  }

  it("logs and does not throw when no webhook URL is configured", async () => {
    delete process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;
    const result = await fireCalculatorViewedWebhook(sampleViewed());
    expect(result.sent).toBe(false);
    expect(result.reason).toBe("webhook_url_not_configured");
  });

  it("POSTs a calculator_viewed event with the identifying params", async () => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL =
      "https://example.test/webhook";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fireCalculatorViewedWebhook(sampleViewed());

    expect(result.sent).toBe(true);
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("expected fetch to have been called");
    const [, options] = call;
    const body = JSON.parse(options.body);
    expect(body.event).toBe("calculator_viewed");
    expect(body.autoRan).toBe(true);
    expect(body.company).toBe("Acme Law Group");
    expect(body.role).toBe("generalist");
    // A viewed event carries no email: it is not gated behind email capture.
    expect(body.email).toBeUndefined();
  });
});

describe("fireBreakdownRequestedWebhook", () => {
  const originalUrl = process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL = originalUrl;
  });

  it("POSTs a breakdown_requested event with the captured email", async () => {
    process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL =
      "https://example.test/webhook";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fireBreakdownRequestedWebhook({
      mode: "paid",
      timestamp: new Date().toISOString(),
      email: "lead@example.com",
      company: "Acme",
      verdict: "outsource_favored",
      totalYearOneCost: 163004.75,
    });

    expect(result.sent).toBe(true);
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("expected fetch to have been called");
    const [, options] = call;
    const body = JSON.parse(options.body);
    expect(body.event).toBe("breakdown_requested");
    expect(body.email).toBe("lead@example.com");
  });
});
