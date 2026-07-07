/**
 * lib/engine/salaryBenchmark.ts
 *
 * Resolves the pre-filled, user-editable salary benchmark for a given HR
 * role level and state. National BLS OEWS medians by default; a conservative
 * CA/LA metro adjustment multiplier applies only when the state is
 * California. Non-CA states are not individually metro-adjusted in v1.
 */

import type { HrRoleLevel } from "./types";
import {
  SALARY_BENCHMARKS,
  CA_METRO_SALARY_MULTIPLIER,
} from "@/data/assumptions";

export interface SalaryBenchmarkResult {
  annualSalary: number;
  source: string;
  lastVerified: string;
  estimated: boolean;
  caMetroAdjusted: boolean;
}

function isCalifornia(state: string): boolean {
  return state.trim().toUpperCase() === "CA";
}

export function resolveSalaryBenchmark(
  roleLevel: HrRoleLevel,
  state: string,
): SalaryBenchmarkResult {
  const benchmark = SALARY_BENCHMARKS[roleLevel];
  const ca = isCalifornia(state);
  const annualSalary = ca
    ? benchmark.value * CA_METRO_SALARY_MULTIPLIER.value
    : benchmark.value;

  return {
    annualSalary,
    source: ca
      ? `${benchmark.source} Adjusted for CA/LA metro: ${CA_METRO_SALARY_MULTIPLIER.source}`
      : benchmark.source,
    lastVerified: benchmark.lastVerified,
    estimated: benchmark.estimated,
    caMetroAdjusted: ca,
  };
}
