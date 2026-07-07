import { describe, it, expect } from "vitest";
import { buildPersonalizedIntro } from "./personalization";

describe("buildPersonalizedIntro", () => {
  it("greets by name and company when both are present", () => {
    expect(buildPersonalizedIntro({ name: "Dana", company: "Acme Inc" })).toBe(
      "Hi Dana, here is Acme Inc's number.",
    );
  });

  it("greets by name only when company is absent", () => {
    expect(buildPersonalizedIntro({ name: "Dana" })).toBe(
      "Hi Dana, here is your number.",
    );
  });

  it("references company only when name is absent", () => {
    expect(buildPersonalizedIntro({ company: "Acme Inc" })).toBe(
      "Here is Acme Inc's number.",
    );
  });

  it("omits entirely (returns null) when neither is present", () => {
    expect(buildPersonalizedIntro({})).toBeNull();
  });

  it("treats whitespace-only values as absent, never a broken token", () => {
    expect(buildPersonalizedIntro({ name: "   ", company: "  " })).toBeNull();
  });

  it("trims surrounding whitespace on real values", () => {
    expect(
      buildPersonalizedIntro({ name: "  Dana  ", company: "  Acme  " }),
    ).toBe("Hi Dana, here is Acme's number.");
  });
});
