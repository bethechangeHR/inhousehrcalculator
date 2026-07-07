import { describe, it, expect } from "vitest";
import { calculateTurnoverRiskCost } from "./turnoverRisk";
import {
  TURNOVER_REPLACEMENT_COST_MULTIPLE,
  TURNOVER_ANNUAL_PROBABILITY,
} from "@/data/assumptions";

describe("calculateTurnoverRiskCost", () => {
  it("maps coordinator to the frontline/entry tier (40%)", () => {
    const result = calculateTurnoverRiskCost(54700, "coordinator");
    expect(result.replacementMultiple).toBe(
      TURNOVER_REPLACEMENT_COST_MULTIPLE.frontlineEntry.value,
    );
  });

  it("maps generalist to the professional/technical tier (80%)", () => {
    const result = calculateTurnoverRiskCost(72910, "generalist");
    expect(result.replacementMultiple).toBe(
      TURNOVER_REPLACEMENT_COST_MULTIPLE.professionalTechnical.value,
    );
  });

  it("maps manager to the leadership tier (200%)", () => {
    const result = calculateTurnoverRiskCost(140030, "manager");
    expect(result.replacementMultiple).toBe(
      TURNOVER_REPLACEMENT_COST_MULTIPLE.leadershipManager.value,
    );
  });

  it("maps director to the leadership tier (200%), same as manager", () => {
    const result = calculateTurnoverRiskCost(266000, "director");
    expect(result.replacementMultiple).toBe(
      TURNOVER_REPLACEMENT_COST_MULTIPLE.leadershipManager.value,
    );
  });

  it("computes probability-weighted annual cost as probability x multiple x salary", () => {
    const salary = 72910;
    const result = calculateTurnoverRiskCost(salary, "generalist");
    const expected =
      TURNOVER_ANNUAL_PROBABILITY.value *
      TURNOVER_REPLACEMENT_COST_MULTIPLE.professionalTechnical.value *
      salary;
    expect(result.annualAmount).toBeCloseTo(expected, 2);
    expect(result.annualProbability).toBe(TURNOVER_ANNUAL_PROBABILITY.value);
  });

  it("flags the line's confidence as matching the probability input's confidence", () => {
    const result = calculateTurnoverRiskCost(72910, "generalist");
    expect(result.confidence).toBe(TURNOVER_ANNUAL_PROBABILITY.confidence);
  });
});
