import { describe, it, expect } from "vitest";
import { determineVerdict } from "./verdict";
import type { RecommendationInput } from "./types";
import { calculateInHouseCost } from "../engine";

function baseInput(
  overrides: Partial<RecommendationInput> = {},
): RecommendationInput {
  const engineResult = calculateInHouseCost({
    baseSalary: 72910,
    state: "CA",
    roleLevel: "generalist",
  });
  return {
    engineResult,
    headcount: 45,
    state: "CA",
    multiState: false,
    industry: "professional_services",
    currentHrSetup: "none",
    promptingReason: "outgrowing_informal_hr",
    roleLevel: "generalist",
    ...overrides,
  };
}

describe("determineVerdict", () => {
  it("favors outsourcing for a typical small/mid ICP company (30 to 150 employees, first or generalist hire)", () => {
    const result = determineVerdict(baseInput({ headcount: 45 }));
    expect(result).toBe("outsource_favored");
  });

  it("recommends in-house honestly for a very large headcount with a specialized ongoing internal need", () => {
    // Very large headcount, director-level role, specialized ongoing need
    // (headcount outgrowing informal HR at real scale). This is the
    // required honest branch: the tool must be able to say in-house is
    // right when the inputs genuinely favor it.
    const engineResult = calculateInHouseCost({
      baseSalary: 266000,
      state: "CA",
      roleLevel: "director",
    });
    const result = determineVerdict(
      baseInput({
        engineResult,
        headcount: 400,
        roleLevel: "director",
        currentHrSetup: "hiring_in_house",
        promptingReason: "outgrowing_informal_hr",
      }),
    );
    expect(result).toBe("in_house_may_be_right");
  });

  it("still favors outsourcing for a small headcount even with a director-level role considered", () => {
    const engineResult = calculateInHouseCost({
      baseSalary: 266000,
      state: "CA",
      roleLevel: "director",
    });
    const result = determineVerdict(
      baseInput({
        engineResult,
        headcount: 20,
        roleLevel: "director",
      }),
    );
    expect(result).toBe("outsource_favored");
  });

  it("favors outsourcing when the company already has an unhappy outsourced/PEO relationship regardless of headcount", () => {
    const result = determineVerdict(
      baseInput({ headcount: 200, currentHrSetup: "outsourced_or_peo" }),
    );
    expect(result).toBe("outsource_favored");
  });

  it("is not rigged: the verdict function can return both possible verdicts across a realistic input range", () => {
    // Sweeps all three inputs the verdict depends on (headcount, roleLevel,
    // currentHrSetup), not headcount alone. determineVerdict requires all
    // three signals to align before it returns in_house_may_be_right, so a
    // sweep that holds roleLevel/currentHrSetup at their outsource-favoring
    // defaults would never reach that branch regardless of how the
    // underlying logic behaves, which would make this test pass even for a
    // truly rigged function. Varying all three is the actual non-rigging
    // proof.
    const verdicts = new Set<string>();
    const headcounts = [5, 20, 45, 80, 150, 250, 400, 600];
    const roleLevels: RecommendationInput["roleLevel"][] = [
      "coordinator",
      "generalist",
      "manager",
      "director",
    ];
    const hrSetups: RecommendationInput["currentHrSetup"][] = [
      "none",
      "office_manager_part_time",
      "outsourced_or_peo",
      "hiring_in_house",
    ];

    for (const headcount of headcounts) {
      for (const roleLevel of roleLevels) {
        for (const currentHrSetup of hrSetups) {
          const result = determineVerdict(
            baseInput({ headcount, roleLevel, currentHrSetup }),
          );
          verdicts.add(result);
        }
      }
    }

    expect(verdicts.size).toBeGreaterThan(1);
  });
});
