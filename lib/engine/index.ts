/**
 * lib/engine/index.ts
 *
 * Composes all itemized cost lines into the fully-loaded annual and monthly
 * cost of one in-house HR hire. Pure, UI-free, no React, no DOM, no network.
 * Computes the in-house cost ONLY. Never computes, stores, or returns any
 * BTC price.
 */

import type { EngineInput, EngineResult, CostLineItem } from "./types";
import { calculatePayrollTaxes } from "./payrollTaxes";
import { calculateBenefitsLoad } from "./benefitsLoad";
import {
  calculateRecruitingCost,
  calculateRampCost,
  calculateHrisCost,
  calculateOverheadCost,
} from "./hiringCosts";
import { calculateTurnoverRiskCost } from "./turnoverRisk";

export * from "./types";
export { resolveSalaryBenchmark } from "./salaryBenchmark";
export { calculatePayrollTaxes } from "./payrollTaxes";
export { calculateBenefitsLoad } from "./benefitsLoad";
export {
  calculateRecruitingCost,
  calculateRampCost,
  calculateHrisCost,
  calculateOverheadCost,
} from "./hiringCosts";
export { calculateTurnoverRiskCost } from "./turnoverRisk";

export function calculateInHouseCost(input: EngineInput): EngineResult {
  const { baseSalary, state, roleLevel } = input;

  const baseSalaryLine: CostLineItem = {
    label: "Base salary",
    annualAmount: baseSalary,
    confidence: "confirmed",
    source: "User-entered or BLS-benchmarked base salary, editable by the user",
  };

  const payrollTaxes = calculatePayrollTaxes(baseSalary, state);
  const { benefitsLoad, ptoCoverageInfo } = calculateBenefitsLoad(baseSalary);
  const recruitingCost = calculateRecruitingCost();
  const rampCost = calculateRampCost(baseSalary);
  const hrisCost = calculateHrisCost();
  const overheadCost = calculateOverheadCost();
  const turnoverRiskCost = calculateTurnoverRiskCost(baseSalary, roleLevel);

  // Total annual cost sums: base salary, payroll taxes, benefits load,
  // recruiting, ramp, HRIS, overhead, and turnover risk. PTO is explicitly
  // EXCLUDED from this sum, it is already inside benefitsLoad and is only
  // surfaced separately as an informational, non-additive breakdown line.
  const totalAnnualCost =
    baseSalaryLine.annualAmount +
    payrollTaxes.total +
    benefitsLoad.annualAmount +
    recruitingCost.annualAmount +
    rampCost.annualAmount +
    hrisCost.annualAmount +
    overheadCost.annualAmount +
    turnoverRiskCost.annualAmount;

  const totalMonthlyCost = totalAnnualCost / 12;

  return {
    baseSalary: baseSalaryLine,
    employerPayrollTaxes: payrollTaxes,
    benefitsLoad,
    ptoCoverageInfo,
    recruitingCost,
    rampCost,
    hrisCost,
    overheadCost,
    turnoverRiskCost,
    totalAnnualCost,
    totalMonthlyCost,
  };
}
