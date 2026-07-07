import { describe, it, expect } from "vitest";
import {
  calculateRecruitingCost,
  calculateRampCost,
  calculateHrisCost,
  calculateOverheadCost,
} from "./hiringCosts";
import {
  RECRUITING_COST_PER_HIRE,
  RAMP_COST_PERCENT_OF_SALARY,
  HRIS_MONTHLY_COST_ESTIMATE,
  OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE,
} from "@/data/assumptions";

describe("calculateRecruitingCost", () => {
  it("returns the flat SHRM cost-per-hire figure regardless of salary", () => {
    const result = calculateRecruitingCost();
    expect(result.annualAmount).toBe(RECRUITING_COST_PER_HIRE.value);
    expect(result.confidence).toBe("confirmed");
  });
});

describe("calculateRampCost", () => {
  it("computes ramp cost as a percentage of base salary", () => {
    const result = calculateRampCost(100000);
    expect(result.annualAmount).toBeCloseTo(
      100000 * RAMP_COST_PERCENT_OF_SALARY.value,
      2,
    );
    expect(result.confidence).toBe("estimate");
  });
});

describe("calculateHrisCost", () => {
  it("annualizes the monthly HRIS estimate", () => {
    const result = calculateHrisCost();
    expect(result.annualAmount).toBeCloseTo(
      HRIS_MONTHLY_COST_ESTIMATE.value * 12,
      2,
    );
    expect(result.confidence).toBe("unverified");
  });
});

describe("calculateOverheadCost", () => {
  it("annualizes the monthly per-employee overhead estimate for one hire", () => {
    const result = calculateOverheadCost();
    expect(result.annualAmount).toBeCloseTo(
      OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE.value * 12,
      2,
    );
    expect(result.confidence).toBe("unverified");
  });
});
