/**
 * channels/pixel.ts
 *
 * Feature-flagged analytics/Meta-pixel hook, OFF by default. Only fires when
 * NEXT_PUBLIC_ENABLE_PIXEL is explicitly set to "true". Never hardwire a
 * pixel ID, always read it from NEXT_PUBLIC_META_PIXEL_ID.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function isPixelEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_PIXEL === "true";
}

export function trackCalculatorCompleted(): void {
  if (!isPixelEnabled()) return;
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!pixelId) {
    // eslint-disable-next-line no-console
    console.warn(
      "[pixel] NEXT_PUBLIC_ENABLE_PIXEL is true but NEXT_PUBLIC_META_PIXEL_ID is not set, skipping.",
    );
    return;
  }
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", "CompleteRegistration");
  }
}
