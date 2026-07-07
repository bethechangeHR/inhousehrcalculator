/**
 * lib/engine/turnoverRisk.ts
 *
 * The quantified "single point of failure" line: probability-weighted
 * annual replacement cost. Two distinct inputs, both stated separately in
 * the result so neither is hidden inside the other:
 *   - annualProbability: the annual likelihood the role turns over
 *     (UNVERIFIED placeholder, see data/assumptions.ts).
 *   - replacementMultiple: if it happens, replacement cost as a percentage
 *     of annual salary, tiered by role level (CONFIRMED, SHRM/Gallup).
 *
 * Because the probability input is unverified, the combined line is flagged
 * "unverified" overall, even though the multiple itself is confirmed. This
 * follows the brief's instruction not to present a line as equally solid as
 * its most solid component when one of its two inputs is a placeholder.
 */

import type { CostLineItem, HrRoleLevel } from "./types";
import {
  TURNOVER_REPLACEMENT_COST_MULTIPLE,
  TURNOVER_ANNUAL_PROBABILITY,
} from "@/data/assumptions";

export type TurnoverRiskResult = CostLineItem & {
  annualProbability: number;
  replacementMultiple: number;
};

function replacementMultipleForRole(roleLevel: HrRoleLevel): number {
  switch (roleLevel) {
    case "coordinator":
      return TURNOVER_REPLACEMENT_COST_MULTIPLE.frontlineEntry.value;
    case "generalist":
      return TURNOVER_REPLACEMENT_COST_MULTIPLE.professionalTechnical.value;
    case "manager":
    case "director":
      return TURNOVER_REPLACEMENT_COST_MULTIPLE.leadershipManager.value;
  }
}

export function calculateTurnoverRiskCost(
  baseSalary: number,
  roleLevel: HrRoleLevel,
): TurnoverRiskResult {
  const replacementMultiple = replacementMultipleForRole(roleLevel);
  const annualProbability = TURNOVER_ANNUAL_PROBABILITY.value;
  const annualAmount = annualProbability * replacementMultiple * baseSalary;

  return {
    label:
      "Turnover risk cost (probability-weighted replacement cost, single point of failure)",
    annualAmount,
    // Overall confidence reflects the weaker of the two inputs: the
    // probability is unverified even though the multiple is confirmed.
    confidence: TURNOVER_ANNUAL_PROBABILITY.confidence,
    source: `Replacement multiple: ${TURNOVER_REPLACEMENT_COST_MULTIPLE.professionalTechnical.source}. Annual probability: ${TURNOVER_ANNUAL_PROBABILITY.source}`,
    annualProbability,
    replacementMultiple,
  };
}
