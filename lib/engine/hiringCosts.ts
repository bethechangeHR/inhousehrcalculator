/**
 * lib/engine/hiringCosts.ts
 *
 * Recruiting cost-per-hire, onboarding/ramp cost, HRIS/software cost, and
 * overhead allocation. All values imported from data/assumptions.ts.
 */

import type { CostLineItem } from "./types";
import {
  RECRUITING_COST_PER_HIRE,
  RAMP_COST_PERCENT_OF_SALARY,
  HRIS_MONTHLY_COST_ESTIMATE,
  OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE,
} from "@/data/assumptions";

export function calculateRecruitingCost(): CostLineItem {
  return {
    label: "Recruiting cost to fill the role (SHRM average cost-per-hire)",
    annualAmount: RECRUITING_COST_PER_HIRE.value,
    confidence: RECRUITING_COST_PER_HIRE.confidence,
    source: RECRUITING_COST_PER_HIRE.source,
  };
}

export function calculateRampCost(baseSalary: number): CostLineItem {
  return {
    label: "Onboarding and ramp cost (time-to-productivity estimate)",
    annualAmount: baseSalary * RAMP_COST_PERCENT_OF_SALARY.value,
    confidence: RAMP_COST_PERCENT_OF_SALARY.confidence,
    source: RAMP_COST_PERCENT_OF_SALARY.source,
  };
}

export function calculateHrisCost(): CostLineItem {
  return {
    label: "HR software and tools (HRIS, compliance subscriptions, estimate)",
    annualAmount: HRIS_MONTHLY_COST_ESTIMATE.value * 12,
    confidence: HRIS_MONTHLY_COST_ESTIMATE.confidence,
    source: HRIS_MONTHLY_COST_ESTIMATE.source,
  };
}

export function calculateOverheadCost(): CostLineItem {
  return {
    label: "Overhead allocation (workspace, equipment, estimate)",
    annualAmount: OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE.value * 12,
    confidence: OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE.confidence,
    source: OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE.source,
  };
}
