import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireCalculatorCompletedWebhook } from "./webhook";
import type { CalculatorCompletedPayload } from "./types";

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
    totalAnnualCost: 163004.75,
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
    expect(body.totalAnnualCost).toBe(payload.totalAnnualCost);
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
