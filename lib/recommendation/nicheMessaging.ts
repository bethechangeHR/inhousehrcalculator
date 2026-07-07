/**
 * lib/recommendation/nicheMessaging.ts
 *
 * BTC-confirmed niches get niche-aware result messaging. Generic buckets
 * (used for salary-benchmark and risk-profile categorization only) get no
 * niche-specific claim attached. Source: btc-kb-lead-magnets.md section 2.
 */

import type { IndustryBucket } from "./types";

const LEGAL_NICHE_MESSAGE =
  "Law firms are one of the niches Be the Change HR works with most closely. A common pattern: an operations manager ends up fielding ADA claims, leave requests, and upset-employee escalations on top of running the firm, without a real outsourced HR relationship behind her.";

const CPG_NICHE_MESSAGE =
  "Natural products and CPG companies are one of the niches Be the Change HR works with most closely. Fast headcount growth, production-floor wage and hour rules, overtime, and multi-state exposure tend to outrun informal HR faster in this space than most.";

export function getNicheMessaging(industry: IndustryBucket): string | null {
  switch (industry) {
    case "legal":
      return LEGAL_NICHE_MESSAGE;
    case "natural_products_cpg":
      return CPG_NICHE_MESSAGE;
    default:
      return null;
  }
}
