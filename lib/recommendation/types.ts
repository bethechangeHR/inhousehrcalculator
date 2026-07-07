/**
 * lib/recommendation/types.ts
 *
 * Pure types for the recommendation/verdict layer. No BTC price anywhere in
 * this module or its outputs.
 */

import type { EngineResult, HrRoleLevel } from "../engine/types";

export type CurrentHrSetup =
  "none" | "office_manager_part_time" | "outsourced_or_peo" | "hiring_in_house";

export type PromptingReason =
  | "first_hire"
  | "role_open_a_while"
  | "outgrowing_informal_hr"
  | "compliance_scare"
  | "comparing_options";

export type IndustryBucket =
  | "legal"
  | "natural_products_cpg"
  | "retail_ecommerce"
  | "professional_services"
  | "healthcare"
  | "construction_trades"
  | "other";

export interface RecommendationInput {
  engineResult: EngineResult;
  headcount: number;
  state: string;
  multiState: boolean;
  industry: IndustryBucket;
  currentHrSetup: CurrentHrSetup;
  promptingReason: PromptingReason;
  roleLevel: HrRoleLevel;
}

export type Verdict = "outsource_favored" | "in_house_may_be_right";

export interface ProofLine {
  headline: string;
  detail: string;
  source: string;
}

export interface RecommendationResult {
  verdict: Verdict;
  verdictHeadline: string;
  verdictExplanation: string;
  capabilityContrast: string[];
  riskAreas: string[];
  proofLine: ProofLine;
  nicheMessaging: string | null;
  ctaText: string;
  ctaUrl: string;
  complianceDisclaimer: string;
}
