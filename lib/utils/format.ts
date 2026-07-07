/**
 * lib/utils/format.ts
 * Presentation-only currency formatting. No calculation logic lives here.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyPrecise(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Rounds up to the nearest $1,000, for an easy-to-read salary default (for
 * example $62,905 becomes $63,000). Rounds up, never down, so the displayed
 * default is never lower than the actual benchmark it is based on. */
export function roundUpToNearestThousand(amount: number): number {
  return Math.ceil(amount / 1000) * 1000;
}

/** Formats a value already rounded to the nearest $1,000 as "$63K". */
export function formatCurrencyThousands(amount: number): string {
  return `$${Math.round(amount / 1000)}K`;
}
