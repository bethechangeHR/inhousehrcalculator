/**
 * channels/pixel.ts
 *
 * Retargeting pixel event layer. Feature-flagged by NEXT_PUBLIC_ENABLE_PIXEL.
 * The flag defaults to off in code, but the feature is intended to be enabled
 * in production (pixel every clicker, cold and paid, for cheap retargeting).
 * See README for how to turn it on.
 *
 * Meta is the primary pixel. Google and LinkedIn are wired as clean hooks that
 * no-op unless their own env IDs are set, so either can be switched on later by
 * setting an env var, with no code change. No pixel ID is ever hardcoded.
 *
 * Base-script injection lives in components/PixelBootstrap.tsx. This module
 * only fires events against pixels that bootstrap already loaded.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    lintrk?: (...args: unknown[]) => void;
  }
}

export function isPixelEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_PIXEL === "true";
}

export function metaPixelId(): string | undefined {
  return process.env.NEXT_PUBLIC_META_PIXEL_ID || undefined;
}

export function googleAdsId(): string | undefined {
  return process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || undefined;
}

export function linkedinPartnerId(): string | undefined {
  return process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || undefined;
}

function fireMeta(kind: "standard" | "custom", event: string): void {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  window.fbq(kind === "standard" ? "track" : "trackCustom", event);
}

function fireGoogle(label: string): void {
  const id = googleAdsId();
  if (!id) return;
  if (typeof window === "undefined" || typeof window.gtag !== "function")
    return;
  window.gtag("event", "conversion", { send_to: id, event_label: label });
}

function fireLinkedIn(): void {
  if (!linkedinPartnerId()) return;
  if (typeof window === "undefined" || typeof window.lintrk !== "function")
    return;
  // LinkedIn conversion IDs are configured in Campaign Manager, not here. This
  // hook is left intentionally minimal until a real conversion ID is provided.
  window.lintrk("track");
}

/**
 * Fires on tool load. Meta gets a custom CalculatorViewed event (the standard
 * PageView is fired once by PixelBootstrap). Google and LinkedIn no-op unless
 * their IDs are set.
 */
export function trackCalculatorViewed(): void {
  if (!isPixelEnabled()) return;
  fireMeta("custom", "CalculatorViewed");
  fireGoogle("calculator_viewed");
  fireLinkedIn();
}

/**
 * Fires when the visitor reaches the full result. Uses a custom
 * CalculatorCompleted Meta event (not a generic standard event) so it can be
 * targeted precisely in Ads Manager.
 */
export function trackCalculatorCompleted(): void {
  if (!isPixelEnabled()) return;
  if (!metaPixelId()) {
    // eslint-disable-next-line no-console
    console.warn(
      "[pixel] NEXT_PUBLIC_ENABLE_PIXEL is true but NEXT_PUBLIC_META_PIXEL_ID is not set, skipping Meta event.",
    );
  }
  fireMeta("custom", "CalculatorCompleted");
  fireGoogle("calculator_completed");
  fireLinkedIn();
}
