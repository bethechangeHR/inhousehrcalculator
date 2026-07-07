/**
 * channels/webhook.ts
 *
 * Fires the calculator_completed event to a configurable outbound webhook
 * URL read from an environment variable. Never hardcode a URL. If the env
 * var is unset (local dev, or not yet configured), logs the payload to the
 * console instead of throwing, so local development and the preview/QA
 * mode never require a live endpoint.
 */

import type { CalculatorCompletedPayload } from "./types";

export async function fireCalculatorCompletedWebhook(
  payload: CalculatorCompletedPayload,
): Promise<{ sent: boolean; reason?: string }> {
  const url = process.env.NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL;

  if (!url) {
    // eslint-disable-next-line no-console
    console.log(
      "[calculator_completed] NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL is not set, logging payload instead of sending:",
      payload,
    );
    return { sent: false, reason: "webhook_url_not_configured" };
  }

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "calculator_completed", ...payload }),
    });
    return { sent: true };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("[calculator_completed] webhook send failed:", error);
    return { sent: false, reason: "network_error" };
  }
}
