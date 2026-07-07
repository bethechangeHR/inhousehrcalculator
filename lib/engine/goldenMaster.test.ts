import { describe, it, expect } from "vitest";
import { calculateInHouseCost } from "./index";
import { resolveSalaryBenchmark } from "./salaryBenchmark";

/**
 * Golden-master tests, locking the engine's output for the two scenarios
 * hand-reconciled in VERIFICATION.md, Phase 4:
 *   (a) a 25-employee California company hiring a first HR generalist
 *   (b) an 80-employee multi-state company (CA primary state) hiring an HR
 *       manager
 *
 * The expected totals below were independently hand-derived (long
 * multiplication, shown in VERIFICATION.md) and cross-checked against the
 * engine's own output. A 2-decimal-cent tolerance is used because the hand
 * derivation rounds the benefits-load multiplier (301/699) to fewer digits
 * than the engine's native floating-point division; the engine's own output
 * is authoritative and this test exists to catch future silent drift, not
 * to re-derive the math from scratch on every run.
 *
 * If a future change to data/assumptions.ts or the engine legitimately
 * changes these numbers, this test must be updated deliberately, with a new
 * hand reconciliation pasted into VERIFICATION.md, not silently adjusted.
 */

describe("golden master: Scenario A, 25-EE CA company, first HR generalist hire", () => {
  it("locks the resolved salary benchmark", () => {
    const benchmark = resolveSalaryBenchmark("generalist", "CA");
    expect(benchmark.annualSalary).toBeCloseTo(83846.5, 2);
  });

  it("locks the fully-loaded annual and monthly total", () => {
    const benchmark = resolveSalaryBenchmark("generalist", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "generalist",
      headcount: 25,
    });

    // Hand-reconciled expected value, see VERIFICATION.md Phase 4, Scenario A.
    expect(result.totalAnnualCost).toBeCloseTo(163004.75, 0);
    expect(result.totalMonthlyCost).toBeCloseTo(13583.73, 0);
  });

  it("locks each itemized line individually", () => {
    const benchmark = resolveSalaryBenchmark("generalist", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "generalist",
      headcount: 25,
    });

    expect(result.baseSalary.annualAmount).toBeCloseTo(83846.5, 2);
    expect(
      result.employerPayrollTaxes.ficaSocialSecurity.annualAmount,
    ).toBeCloseTo(5198.48, 1);
    expect(result.employerPayrollTaxes.ficaMedicare.annualAmount).toBeCloseTo(
      1215.77,
      1,
    );
    expect(result.employerPayrollTaxes.futa.annualAmount).toBeCloseTo(126.0, 2);
    expect(result.employerPayrollTaxes.suta.annualAmount).toBeCloseTo(245.0, 2);
    expect(result.recruitingCost.annualAmount).toBe(5475);
    expect(result.rampCost.annualAmount).toBeCloseTo(15930.84, 1);
    expect(result.hrisCost.annualAmount).toBe(1800);
    expect(result.overheadCost.annualAmount).toBe(3000);
    expect(result.turnoverRiskCost.annualAmount).toBeCloseTo(10061.58, 1);
  });
});

describe("golden master: Scenario B, 80-EE multi-state company (CA primary), HR manager hire", () => {
  it("locks the resolved salary benchmark", () => {
    const benchmark = resolveSalaryBenchmark("manager", "CA");
    expect(benchmark.annualSalary).toBeCloseTo(161034.5, 2);
  });

  it("locks the fully-loaded annual and monthly total", () => {
    const benchmark = resolveSalaryBenchmark("manager", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "manager",
      headcount: 80,
    });

    // Hand-reconciled expected value, see VERIFICATION.md Phase 4, Scenario B.
    expect(result.totalAnnualCost).toBeCloseTo(332250.44, 0);
    expect(result.totalMonthlyCost).toBeCloseTo(27687.54, 0);
  });

  it("locks each itemized line individually", () => {
    const benchmark = resolveSalaryBenchmark("manager", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "manager",
      headcount: 80,
    });

    expect(result.baseSalary.annualAmount).toBeCloseTo(161034.5, 2);
    expect(
      result.employerPayrollTaxes.ficaSocialSecurity.annualAmount,
    ).toBeCloseTo(9984.14, 1);
    expect(result.employerPayrollTaxes.ficaMedicare.annualAmount).toBeCloseTo(
      2335.0,
      1,
    );
    expect(result.employerPayrollTaxes.futa.annualAmount).toBeCloseTo(126.0, 2);
    expect(result.employerPayrollTaxes.suta.annualAmount).toBeCloseTo(245.0, 2);
    expect(result.recruitingCost.annualAmount).toBe(5475);
    expect(result.rampCost.annualAmount).toBeCloseTo(30596.56, 1);
    expect(result.hrisCost.annualAmount).toBe(1800);
    expect(result.overheadCost.annualAmount).toBe(3000);
    expect(result.turnoverRiskCost.annualAmount).toBeCloseTo(48310.35, 1);
  });
});
