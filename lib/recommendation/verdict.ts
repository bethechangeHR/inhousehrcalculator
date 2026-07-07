/**
 * lib/recommendation/verdict.ts
 *
 * The honest verdict branch. The tool must be able to recommend an in-house
 * hire when the inputs genuinely favor it (very large headcount, a
 * specialized ongoing internal need). It is not rigged to always conclude
 * "outsource". BTC's own base ICP is 10 to 150 employees
 * (btc-kb-client-facing.md, section 2); well above that band, with a
 * senior/specialized role and a genuine ongoing internal need signal, a
 * dedicated in-house hire (or an in-house function BTC would not try to
 * replace) is the honest answer, and the tool says so.
 *
 * Threshold reasoning (a named, changeable constant, not a magic number
 * buried in logic): headcount above HEADCOUNT_INHOUSE_THRESHOLD, combined
 * with a manager-or-director-level role AND a currentHrSetup signal that
 * the company is already actively building out an internal HR function
 * ("hiring_in_house"), is treated as the in-house-favored branch. A large
 * headcount alone, or a senior role alone, is not sufficient on its own,
 * both signals plus the setup context must align, so the branch is not
 * trivially reachable by a single input and represents a genuine judgment
 * call rather than a coin flip.
 */

import type { RecommendationInput, Verdict } from "./types";

export const HEADCOUNT_INHOUSE_THRESHOLD = 150;

export function determineVerdict(input: RecommendationInput): Verdict {
  const { headcount, roleLevel, currentHrSetup } = input;

  const largeHeadcount = headcount > HEADCOUNT_INHOUSE_THRESHOLD;
  const seniorRole = roleLevel === "manager" || roleLevel === "director";
  const activelyBuildingInternal = currentHrSetup === "hiring_in_house";

  if (largeHeadcount && seniorRole && activelyBuildingInternal) {
    return "in_house_may_be_right";
  }

  return "outsource_favored";
}
