import { describe, it, expect } from "vitest";
import { calculateInHouseCost } from "./index";
import type { EngineInput } from "./types";

describe("calculateInHouseCost, composition and edge cases", () => {
  it("computes a positive recurring total for a typical CA generalist hire", () => {
    const input: EngineInput = {
      baseSalary: 72910,
      state: "CA",
      roleLevel: "generalist",
    };
    const result = calculateInHouseCost(input);
    expect(result.totalAnnualRecurringCost).toBeGreaterThan(input.baseSalary);
    expect(result.totalMonthlyCost).toBeCloseTo(
      result.totalAnnualRecurringCost / 12,
      6,
    );
    expect(result.totalYearOneCost).toBeGreaterThan(
      result.totalAnnualRecurringCost,
    );
  });

  it("does not double-count PTO in the total (PTO excluded from sum, benefits load included once)", () => {
    const input: EngineInput = {
      baseSalary: 100000,
      state: "CA",
      roleLevel: "generalist",
    };
    const result = calculateInHouseCost(input);
    const manualRecurringSum =
      result.baseSalary.annualAmount +
      result.employerPayrollTaxes.total +
      result.benefitsLoad.annualAmount +
      result.hrisCost.annualAmount +
      result.turnoverRiskCost.annualAmount;
    expect(result.totalAnnualRecurringCost).toBeCloseTo(manualRecurringSum, 2);

    const manualOneTimeSum =
      result.recruitingCost.annualAmount +
      result.rampCost.annualAmount +
      result.equipmentSetupCost.annualAmount;
    expect(result.totalOneTimeCost).toBeCloseTo(manualOneTimeSum, 2);
    expect(result.totalYearOneCost).toBeCloseTo(
      manualRecurringSum + manualOneTimeSum,
      2,
    );

    // Adding PTO again would inflate the total, confirm it does NOT match.
    const withPtoDoubleCounted =
      manualRecurringSum + result.ptoCoverageInfo.annualAmount;
    expect(result.totalAnnualRecurringCost).not.toBeCloseTo(
      withPtoDoubleCounted,
      2,
    );
  });

  it("handles a tiny-headcount company (5 employees) without error", () => {
    const input: EngineInput = {
      baseSalary: 54700,
      state: "TX",
      roleLevel: "coordinator",
      headcount: 5,
    };
    const result = calculateInHouseCost(input);
    expect(result.totalYearOneCost).toBeGreaterThan(0);
    expect(Number.isFinite(result.totalYearOneCost)).toBe(true);
  });

  it("handles a very large headcount company (300 employees) without error", () => {
    const input: EngineInput = {
      baseSalary: 266000,
      state: "CA",
      roleLevel: "director",
      headcount: 300,
    };
    const result = calculateInHouseCost(input);
    expect(result.totalYearOneCost).toBeGreaterThan(0);
    expect(Number.isFinite(result.totalYearOneCost)).toBe(true);
  });

  it("handles a missing optional headcount input (undefined) without error", () => {
    const input: EngineInput = {
      baseSalary: 140030,
      state: "NY",
      roleLevel: "manager",
    };
    const result = calculateInHouseCost(input);
    expect(result.totalYearOneCost).toBeGreaterThan(0);
  });

  it("produces a different (higher) FUTA line for CA vs a non-CA state at the same salary", () => {
    const ca = calculateInHouseCost({
      baseSalary: 72910,
      state: "CA",
      roleLevel: "generalist",
    });
    const tx = calculateInHouseCost({
      baseSalary: 72910,
      state: "TX",
      roleLevel: "generalist",
    });
    expect(ca.employerPayrollTaxes.futa.annualAmount).toBeGreaterThan(
      tx.employerPayrollTaxes.futa.annualAmount,
    );
  });

  it("never includes a BTC price field anywhere on the result object", () => {
    const result = calculateInHouseCost({
      baseSalary: 72910,
      state: "CA",
      roleLevel: "generalist",
    });
    const json = JSON.stringify(result).toLowerCase();
    // Defensive scan: the engine result must never contain BTC pricing
    // language. This is a structural guarantee, not just a copy-review one.
    expect(json).not.toMatch(/retainer/);
    expect(json).not.toMatch(/\$799/);
    expect(json).not.toMatch(/\$821/);
    expect(json).not.toMatch(/btc price/);
  });

  it("does not throw for a multi-state style input (state is a single primary code, multi-state flag lives outside the engine)", () => {
    // The engine itself only accepts one primary state code; multi-state
    // complexity is a qualitative flag handled in lib/recommendation, not a
    // separate tax jurisdiction calculation. This test documents that
    // boundary and confirms the engine still behaves for a representative
    // "primary state of a multi-state employer" input.
    const result = calculateInHouseCost({
      baseSalary: 140030,
      state: "CA",
      roleLevel: "manager",
      headcount: 80,
    });
    expect(result.totalYearOneCost).toBeGreaterThan(0);
  });
});
