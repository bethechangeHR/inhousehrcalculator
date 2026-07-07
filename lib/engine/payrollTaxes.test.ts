import { describe, it, expect } from "vitest";
import { calculatePayrollTaxes } from "./payrollTaxes";
import {
  FICA_SOCIAL_SECURITY_RATE,
  FICA_SOCIAL_SECURITY_WAGE_BASE_2026,
  FICA_MEDICARE_RATE,
  FUTA_EFFECTIVE_RATE_STANDARD,
  FUTA_CA_EFFECTIVE_RATE_2025,
  FUTA_WAGE_BASE,
  CA_SUTA_NEW_EMPLOYER_RATE,
  CA_ETT_RATE,
  CA_SUTA_WAGE_BASE,
  GENERIC_SUTA_RATE_PLACEHOLDER,
  GENERIC_SUTA_WAGE_BASE_PLACEHOLDER,
} from "@/data/assumptions";

describe("calculatePayrollTaxes", () => {
  it("computes FICA Social Security under the wage base correctly", () => {
    const result = calculatePayrollTaxes(72910, "CA");
    const expectedSs = 72910 * FICA_SOCIAL_SECURITY_RATE.value;
    expect(result.ficaSocialSecurity.annualAmount).toBeCloseTo(expectedSs, 2);
  });

  it("caps FICA Social Security at the wage base for high salaries", () => {
    const result = calculatePayrollTaxes(266000, "CA");
    const expectedSs =
      FICA_SOCIAL_SECURITY_WAGE_BASE_2026.value *
      FICA_SOCIAL_SECURITY_RATE.value;
    expect(result.ficaSocialSecurity.annualAmount).toBeCloseTo(expectedSs, 2);
  });

  it("computes FICA Medicare uncapped", () => {
    const result = calculatePayrollTaxes(266000, "CA");
    const expectedMedicare = 266000 * FICA_MEDICARE_RATE.value;
    expect(result.ficaMedicare.annualAmount).toBeCloseTo(expectedMedicare, 2);
  });

  it("applies the California FUTA credit-reduction effective rate for CA", () => {
    const result = calculatePayrollTaxes(72910, "CA");
    const expectedFuta =
      FUTA_WAGE_BASE.value * FUTA_CA_EFFECTIVE_RATE_2025.value;
    expect(result.futa.annualAmount).toBeCloseTo(expectedFuta, 2);
  });

  it("applies the standard effective FUTA rate for a non-CA state", () => {
    const result = calculatePayrollTaxes(72910, "TX");
    const expectedFuta =
      FUTA_WAGE_BASE.value * FUTA_EFFECTIVE_RATE_STANDARD.value;
    expect(result.futa.annualAmount).toBeCloseTo(expectedFuta, 2);
  });

  it("computes CA SUTA as new-employer UI rate plus ETT on the CA wage base", () => {
    const result = calculatePayrollTaxes(72910, "CA");
    const expectedSuta =
      CA_SUTA_WAGE_BASE.value *
      (CA_SUTA_NEW_EMPLOYER_RATE.value + CA_ETT_RATE.value);
    expect(result.suta.annualAmount).toBeCloseTo(expectedSuta, 2);
  });

  it("uses the generic SUTA placeholder for a non-CA state", () => {
    const result = calculatePayrollTaxes(72910, "TX");
    const expectedSuta =
      GENERIC_SUTA_WAGE_BASE_PLACEHOLDER.value *
      GENERIC_SUTA_RATE_PLACEHOLDER.value;
    expect(result.suta.annualAmount).toBeCloseTo(expectedSuta, 2);
    expect(result.suta.confidence).toBe("estimate");
  });

  it("sums all four payroll tax lines into total", () => {
    const result = calculatePayrollTaxes(72910, "CA");
    const sum =
      result.ficaSocialSecurity.annualAmount +
      result.ficaMedicare.annualAmount +
      result.futa.annualAmount +
      result.suta.annualAmount;
    expect(result.total).toBeCloseTo(sum, 2);
  });

  it("is case-insensitive on state code for CA detection", () => {
    const lower = calculatePayrollTaxes(72910, "ca");
    const upper = calculatePayrollTaxes(72910, "CA");
    expect(lower.futa.annualAmount).toBeCloseTo(upper.futa.annualAmount, 6);
  });
});
