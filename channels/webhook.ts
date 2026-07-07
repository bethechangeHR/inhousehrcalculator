/**
 * channels/webhook.ts
 *
 * Fires calculator events to a configurable outbound webhook URL read from an
 * environment variable. Never hardcode a URL. If the env var is unset (local
 * dev, or not yet configured), logs the payload to the console instead of
 * throwing, so local development and the preview/QA mode never require a live
 * endpoint.
 *
 * Three events, all posting to the same configurable endpoint with an `event`
 * discriminator:
 *   - calculator_viewed: fires on tool load, ungated, with whatever
 *     identifying params are present. A click alone is an interest signal.
 *   - calculator_completed: fires when the visitor reaches the full result.
 *   - breakdown_requested: fires when the visitor asks to be emailed the
 *     itemized breakdown from the result page.
 */

import type {
  BreakdownRequestedPayload,
  CalculatorCompletedPayload,
  CalculatorViewedPayload,
} from "./types";

type WebhookResult = { sent: boolean; reason?: string };

async function postEvent(
  event: string,
  payload: Record<string, unknown>,
): Promise<WebhookResult> {
  const url = process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;

  if (!url) {
    // eslint-disable-next-line no-console
    console.log(
      `[${event}] NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL is not set, logging payload instead of sending:`,
      payload,
    );
    return { sent: false, reason: "webhook_url_not_configured" };
  }

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, ...payload }),
    });
    return { sent: true };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[${event}] webhook send failed:`, error);
    return { sent: false, reason: "network_error" };
  }
}

export async function fireCalculatorViewedWebhook(
  payload: CalculatorViewedPayload,
): Promise<WebhookResult> {
  return postEvent("calculator_viewed", { ...payload });
}

export async function fireCalculatorCompletedWebhook(
  payload: CalculatorCompletedPayload,
): Promise<WebhookResult> {
  return postEvent("calculator_completed", { ...payload });
}

export async function fireBreakdownRequestedWebhook(
  payload: BreakdownRequestedPayload,
): Promise<WebhookResult> {
  return postEvent("breakdown_requested", { ...payload });
}
