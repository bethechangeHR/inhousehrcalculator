/**
 * lib/engine/benefitsLoad.ts
 *
 * Benefits load per BLS ECEC. IMPORTANT conversion: BLS reports benefits as
 * 30.1% of TOTAL compensation (wages + benefits = 100%), not 30.1% of base
 * salary. To apply this correctly against base salary alone, convert to a
 * wages-based multiplier: benefits / wages = 0.301 / (1 - 0.301) = 0.301 /
 * 0.699 ≈ 0.4306. Multiplying base salary by 0.301 directly would understate
 * the true benefits load, since it would treat 30.1% as if it were already
 * a percentage of wages rather than of the combined total.
 *
 * PTO/holidays are INCLUDED inside the 30.1% total benefits figure per BLS
 * ECEC's own component structure (paid leave is one of several categories
 * inside total benefits, alongside supplemental pay, insurance, retirement,
 * and legally required benefits). This module therefore does NOT add a
 * separate PTO cost on top of the benefits load. It only derives a labeled,
 * informational sub-share for the itemized UI breakdown, drawn from inside
 * the same benefits figure, never summed again into the total.
 */

import type { CostLineItem } from "./types";
import {
  BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP,
  PTO_SHARE_OF_BENEFITS_LOAD,
} from "@/data/assumptions";

export interface BenefitsLoadResult {
  benefitsLoad: CostLineItem;
  /** Informational only. Already included inside benefitsLoad.annualAmount.
   * Never add this to a running total separately. */
  ptoCoverageInfo: CostLineItem;
}

export function calculateBenefitsLoad(baseSalary: number): BenefitsLoadResult {
  const totalCompPercent = BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.value;
  // Convert "benefits as % of total comp" into "benefits as % of wages".
  const wagesBasedMultiplier = totalCompPercent / (1 - totalCompPercent);
  const benefitsAmount = baseSalary * wagesBasedMultiplier;

  const benefitsLoad: CostLineItem = {
    label: "Benefits load (health, retirement, other, per BLS ECEC)",
    annualAmount: benefitsAmount,
    confidence: BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.confidence,
    source: BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.source,
  };

  const ptoAmount = benefitsAmount * PTO_SHARE_OF_BENEFITS_LOAD.value;
  const ptoCoverageInfo: CostLineItem = {
    label:
      "of which, paid time off / holidays (included in benefits load above, not additive)",
    annualAmount: ptoAmount,
    confidence: PTO_SHARE_OF_BENEFITS_LOAD.confidence,
    source: PTO_SHARE_OF_BENEFITS_LOAD.source,
  };

  return { benefitsLoad, ptoCoverageInfo };
}
