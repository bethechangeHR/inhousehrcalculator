import { describe, it, expect } from "vitest";
import { resolveSalaryBenchmark } from "./salaryBenchmark";
import {
  SALARY_BENCHMARKS,
  CA_METRO_SALARY_MULTIPLIER,
} from "@/data/assumptions";

describe("resolveSalaryBenchmark", () => {
  it("returns the national median for a non-CA state", () => {
    const result = resolveSalaryBenchmark("generalist", "TX");
    expect(result.annualSalary).toBe(SALARY_BENCHMARKS.generalist.value);
  });

  it("applies the CA metro multiplier for California", () => {
    const result = resolveSalaryBenchmark("manager", "CA");
    const expected =
      SALARY_BENCHMARKS.manager.value * CA_METRO_SALARY_MULTIPLIER.value;
    expect(result.annualSalary).toBeCloseTo(expected, 2);
  });

  it("is case-insensitive for the CA check", () => {
    const lower = resolveSalaryBenchmark("generalist", "ca");
    const upper = resolveSalaryBenchmark("generalist", "CA");
    expect(lower.annualSalary).toBeCloseTo(upper.annualSalary, 6);
  });

  it("surfaces the estimated flag for coordinator (not BLS-sourced)", () => {
    const result = resolveSalaryBenchmark("coordinator", "TX");
    expect(result.estimated).toBe(true);
  });

  it("surfaces confirmed for generalist and manager (BLS-sourced)", () => {
    expect(resolveSalaryBenchmark("generalist", "TX").estimated).toBe(false);
    expect(resolveSalaryBenchmark("manager", "TX").estimated).toBe(false);
  });

  it("surfaces the estimated flag for director (not BLS-sourced)", () => {
    const result = resolveSalaryBenchmark("director", "TX");
    expect(result.estimated).toBe(true);
  });
});
