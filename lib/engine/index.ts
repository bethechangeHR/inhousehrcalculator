/**
 * lib/engine/index.ts
 *
 * Composes all itemized cost lines into the fully-loaded cost of one
 * in-house HR hire. Pure, UI-free, no React, no DOM, no network. Computes
 * the in-house cost ONLY. Never computes, stores, or returns any BTC price.
 *
 * Cost lines split into two categories, since blending them into a single
 * "annual cost" figure overstates the true steady-state cost from year two
 * onward:
 *   - Recurring: base salary, payroll taxes, benefits load, HRIS, turnover
 *     risk. Incurred every year the hire is employed.
 *   - One-time: recruiting, ramp/onboarding, equipment setup. Incurred only
 *     in the year the hire is made.
 */

import type { EngineInput, EngineResult, CostLineItem } from "./types";
import { calculatePayrollTaxes } from "./payrollTaxes";
import { calculateBenefitsLoad } from "./benefitsLoad";
import {
  calculateRecruitingCost,
  calculateRampCost,
  calculateHrisCost,
  calculateEquipmentSetupCost,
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
  calculateEquipmentSetupCost,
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
  const hrisCost = calculateHrisCost();
  const turnoverRiskCost = calculateTurnoverRiskCost(baseSalary, roleLevel);

  const recruitingCost = calculateRecruitingCost();
  const rampCost = calculateRampCost(baseSalary);
  const equipmentSetupCost = calculateEquipmentSetupCost();

  // Recurring total: what this hire costs every year, steady-state. PTO is
  // explicitly EXCLUDED, it is already inside benefitsLoad and is only
  // surfaced separately as an informational, non-additive breakdown line.
  const totalAnnualRecurringCost =
    baseSalaryLine.annualAmount +
    payrollTaxes.total +
    benefitsLoad.annualAmount +
    hrisCost.annualAmount +
    turnoverRiskCost.annualAmount;

  const totalMonthlyCost = totalAnnualRecurringCost / 12;

  // One-time total: incurred only in the year the hire is made.
  const totalOneTimeCost =
    recruitingCost.annualAmount +
    rampCost.annualAmount +
    equipmentSetupCost.annualAmount;

  const totalYearOneCost = totalAnnualRecurringCost + totalOneTimeCost;

  return {
    baseSalary: baseSalaryLine,
    employerPayrollTaxes: payrollTaxes,
    benefitsLoad,
    ptoCoverageInfo,
    hrisCost,
    turnoverRiskCost,
    totalAnnualRecurringCost,
    totalMonthlyCost,
    recruitingCost,
    rampCost,
    equipmentSetupCost,
    totalOneTimeCost,
    totalYearOneCost,
  };
}
