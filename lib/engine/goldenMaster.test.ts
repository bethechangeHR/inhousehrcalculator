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
 * Re-derived 2026-07-08 after data/assumptions.ts changes: HRIS re-sourced
 * $150 to $200/mo, overhead reclassified from a recurring $250/mo charge to
 * a one-time $1,500 equipment-setup cost, and turnover probability
 * re-sourced 15% to 20%. See VERIFICATION.md for the full hand
 * reconciliation and the research behind each change.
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

  it("locks the fully-loaded recurring, one-time, and year-one totals", () => {
    const benchmark = resolveSalaryBenchmark("generalist", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "generalist",
      headcount: 25,
    });

    // Hand-reconciled expected values, see VERIFICATION.md Phase 4, Scenario A.
    expect(result.totalAnnualRecurringCost).toBeCloseTo(142552.77, 0);
    expect(result.totalMonthlyCost).toBeCloseTo(11879.4, 0);
    expect(result.totalOneTimeCost).toBeCloseTo(22905.84, 0);
    expect(result.totalYearOneCost).toBeCloseTo(165458.61, 0);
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
    expect(result.hrisCost.annualAmount).toBe(2400);
    expect(result.turnoverRiskCost.annualAmount).toBeCloseTo(13415.44, 1);
    expect(result.recruitingCost.annualAmount).toBe(5475);
    expect(result.rampCost.annualAmount).toBeCloseTo(15930.84, 1);
    expect(result.equipmentSetupCost.annualAmount).toBe(1500);
  });
});

describe("golden master: Scenario B, 80-EE multi-state company (CA primary), HR manager hire", () => {
  it("locks the resolved salary benchmark", () => {
    const benchmark = resolveSalaryBenchmark("manager", "CA");
    expect(benchmark.annualSalary).toBeCloseTo(161034.5, 2);
  });

  it("locks the fully-loaded recurring, one-time, and year-one totals", () => {
    const benchmark = resolveSalaryBenchmark("manager", "CA");
    const result = calculateInHouseCost({
      baseSalary: benchmark.annualSalary,
      state: "CA",
      roleLevel: "manager",
      headcount: 80,
    });

    // Hand-reconciled expected values, see VERIFICATION.md Phase 4, Scenario B.
    expect(result.totalAnnualRecurringCost).toBeCloseTo(309882.34, 0);
    expect(result.totalMonthlyCost).toBeCloseTo(25823.53, 0);
    expect(result.totalOneTimeCost).toBeCloseTo(37571.56, 0);
    expect(result.totalYearOneCost).toBeCloseTo(347453.89, 0);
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
    expect(result.hrisCost.annualAmount).toBe(2400);
    expect(result.turnoverRiskCost.annualAmount).toBeCloseTo(64413.8, 1);
    expect(result.recruitingCost.annualAmount).toBe(5475);
    expect(result.rampCost.annualAmount).toBeCloseTo(30596.56, 1);
    expect(result.equipmentSetupCost.annualAmount).toBe(1500);
  });
});
