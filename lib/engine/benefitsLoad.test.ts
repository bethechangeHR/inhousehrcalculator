import { describe, it, expect } from "vitest";
import { calculateBenefitsLoad } from "./benefitsLoad";
import {
  BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP,
  PTO_SHARE_OF_BENEFITS_LOAD,
} from "@/data/assumptions";

describe("calculateBenefitsLoad", () => {
  it("converts the 30.1%-of-total-compensation figure into a wages-based multiplier", () => {
    // BLS ECEC: benefits are 30.1% of TOTAL comp, wages are 69.9%. To
    // express benefits as a percentage of BASE SALARY (wages), the
    // multiplier is 0.301 / 0.699, not 0.301 directly.
    const baseSalary = 72910;
    const result = calculateBenefitsLoad(baseSalary);
    const expectedMultiplier =
      BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.value /
      (1 - BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.value);
    const expectedAmount = baseSalary * expectedMultiplier;
    expect(result.benefitsLoad.annualAmount).toBeCloseTo(expectedAmount, 2);
  });

  it("derives the PTO info line as a sub-share of the benefits load, non-additive", () => {
    const baseSalary = 100000;
    const result = calculateBenefitsLoad(baseSalary);
    const expectedPto =
      result.benefitsLoad.annualAmount * PTO_SHARE_OF_BENEFITS_LOAD.value;
    expect(result.ptoCoverageInfo.annualAmount).toBeCloseTo(expectedPto, 2);
    // PTO must be strictly less than the total benefits load, since it is a
    // sub-component, not an addition.
    expect(result.ptoCoverageInfo.annualAmount).toBeLessThan(
      result.benefitsLoad.annualAmount,
    );
  });

  it("scales linearly with base salary", () => {
    const low = calculateBenefitsLoad(50000);
    const high = calculateBenefitsLoad(100000);
    expect(high.benefitsLoad.annualAmount).toBeCloseTo(
      low.benefitsLoad.annualAmount * 2,
      2,
    );
  });
});
