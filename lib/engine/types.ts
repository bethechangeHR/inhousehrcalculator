/**
 * lib/engine/types.ts
 *
 * Pure types for the in-house cost engine. No React, no DOM, no network.
 */

export type HrRoleLevel = "coordinator" | "generalist" | "manager" | "director";

export interface EngineInput {
  /** Annual base salary in USD. Caller resolves this from a BLS benchmark
   * (see data/assumptions.ts) or a user-edited override before calling the
   * engine. The engine itself does not look up benchmarks by role, it only
   * computes the fully-loaded cost of a given base salary. */
  baseSalary: number;
  /** Two-letter US state code, e.g. "CA". Drives FUTA credit-reduction and
   * SUTA modeling. */
  state: string;
  /** HR role level, drives which turnover replacement-cost tier applies. */
  roleLevel: HrRoleLevel;
  /** Total headcount at the company. Not currently used by any cost line in
   * this engine (overhead and every other line are computed per-hire,
   * independent of total company size). Accepted here so callers can pass
   * it through for context and so the recommendation layer and UI can use
   * it without a second input shape. Reserved for future headcount-scaled
   * cost lines if that becomes warranted. */
  headcount?: number;
}

export interface CostLineItem {
  label: string;
  annualAmount: number;
  /** "confirmed" | "estimate" | "unverified", mirrors data/assumptions.ts
   * confidence flags so the UI can visually distinguish solid lines from
   * flagged ones. */
  confidence: "confirmed" | "estimate" | "unverified";
  /** Human-readable citation, surfaced inline in the itemized breakdown. */
  source: string;
}

export interface EngineResult {
  baseSalary: CostLineItem;
  employerPayrollTaxes: {
    ficaSocialSecurity: CostLineItem;
    ficaMedicare: CostLineItem;
    futa: CostLineItem;
    suta: CostLineItem;
    total: number;
  };
  benefitsLoad: CostLineItem;
  /** Non-additive, informational only. Already included inside
   * benefitsLoad. Never sum this into totalAnnualCost separately. */
  ptoCoverageInfo: CostLineItem;
  recruitingCost: CostLineItem;
  rampCost: CostLineItem;
  hrisCost: CostLineItem;
  overheadCost: CostLineItem;
  turnoverRiskCost: CostLineItem & {
    annualProbability: number;
    replacementMultiple: number;
  };
  totalAnnualCost: number;
  totalMonthlyCost: number;
}
