import { describe, it, expect } from "vitest";
import { buildRecommendation } from "./index";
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

describe("buildRecommendation", () => {
  it("returns the correct booking URL", () => {
    const result = buildRecommendation(baseInput());
    expect(result.ctaUrl).toBe(
      "https://meetings.hubspot.com/bethechangehr/discoverycall",
    );
  });

  it("includes the compliance disclaimer verbatim", () => {
    const result = buildRecommendation(baseInput());
    expect(result.complianceDisclaimer).toMatch(/not legal or tax advice/i);
  });

  it("attaches niche messaging for legal industry", () => {
    const result = buildRecommendation(baseInput({ industry: "legal" }));
    expect(result.nicheMessaging).not.toBeNull();
    expect(result.nicheMessaging).toMatch(/law firm/i);
  });

  it("attaches niche messaging for natural products / CPG", () => {
    const result = buildRecommendation(
      baseInput({ industry: "natural_products_cpg" }),
    );
    expect(result.nicheMessaging).not.toBeNull();
    expect(result.nicheMessaging).toMatch(/natural products|cpg/i);
  });

  it("attaches no niche messaging for generic buckets", () => {
    const genericBuckets = [
      "retail_ecommerce",
      "professional_services",
      "healthcare",
      "construction_trades",
      "other",
    ] as const;
    for (const industry of genericBuckets) {
      const result = buildRecommendation(baseInput({ industry }));
      expect(result.nicheMessaging).toBeNull();
    }
  });

  it("adds a California risk area for CA companies", () => {
    const result = buildRecommendation(baseInput({ state: "CA" }));
    expect(result.riskAreas.some((r) => /california/i.test(r))).toBe(true);
  });

  it("adds a multi-state risk area when multiState is true", () => {
    const result = buildRecommendation(baseInput({ multiState: true }));
    expect(result.riskAreas.some((r) => /more than one state/i.test(r))).toBe(
      true,
    );
  });

  it("returns the honest in-house verdict for the required realistic large-headcount scenario", () => {
    const engineResult = calculateInHouseCost({
      baseSalary: 266000,
      state: "CA",
      roleLevel: "director",
    });
    const result = buildRecommendation(
      baseInput({
        engineResult,
        headcount: 400,
        roleLevel: "director",
        currentHrSetup: "hiring_in_house",
      }),
    );
    expect(result.verdict).toBe("in_house_may_be_right");
    expect(result.verdictHeadline).toMatch(/in-house hire may genuinely/i);
  });

  it("never includes BTC pricing language anywhere in the recommendation output", () => {
    const scenarios: Partial<RecommendationInput>[] = [
      { headcount: 20 },
      {
        headcount: 400,
        roleLevel: "director",
        currentHrSetup: "hiring_in_house",
      },
      { industry: "legal" },
      { industry: "natural_products_cpg" },
    ];
    for (const overrides of scenarios) {
      const result = buildRecommendation(baseInput(overrides));
      const json = JSON.stringify(result).toLowerCase();
      expect(json).not.toMatch(/retainer/);
      expect(json).not.toMatch(/\$799/);
      expect(json).not.toMatch(/\$821/);
      expect(json).not.toMatch(/\$3,000/);
      expect(json).not.toMatch(/per month/);
      expect(json).not.toMatch(/\/mo\b/);
    }
  });

  it("never implies BTC's price is roughly comparable to the displayed in-house cost", () => {
    // "For roughly what this hire costs, you get a whole team" is an implied
    // cost-equivalence claim about BTC's own price, which rule zero forbids
    // just as much as a literal dollar figure would.
    const result = buildRecommendation(baseInput());
    const json = JSON.stringify(result).toLowerCase();
    expect(json).not.toMatch(/roughly what this hire costs/);
    expect(json).not.toMatch(/for (roughly|about|around) what/);
    expect(json).not.toMatch(/same or less than a hire/);
  });

  it("never contains an em dash or en dash in any generated string field", () => {
    const result = buildRecommendation(baseInput());
    const json = JSON.stringify(result);
    expect(json).not.toMatch(/—/); // em dash
    expect(json).not.toMatch(/–/); // en dash
  });

  it("includes exactly one proof line with a prospect-safe source citation", () => {
    const result = buildRecommendation(baseInput());
    // The citation must never point to an internal-only file a prospect has
    // no way to open or verify.
    expect(result.proofLine.source).not.toMatch(/\.md/);
    expect(result.proofLine.source).toMatch(/be the change hr/i);
    expect(result.proofLine.headline.length).toBeGreaterThan(0);
  });

  it("never cites an internal-only markdown filename anywhere in the recommendation output", () => {
    const result = buildRecommendation(baseInput());
    const json = JSON.stringify(result);
    expect(json).not.toMatch(/\.md/);
  });
});
