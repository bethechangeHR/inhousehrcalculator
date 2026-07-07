import { describe, it, expect } from "vitest";
import {
  resolveChannelMode,
  parseEmailModePrefill,
  canAutoRun,
} from "./resolveMode";

describe("resolveChannelMode", () => {
  it("resolves email mode from an explicit mode=email param", () => {
    const params = new URLSearchParams("mode=email&company=Acme");
    expect(resolveChannelMode(params)).toBe("email");
  });

  it("resolves paid mode from an explicit mode=paid param", () => {
    const params = new URLSearchParams("mode=paid");
    expect(resolveChannelMode(params)).toBe("paid");
  });

  it("defaults to paid mode for an anonymous visitor with no params", () => {
    const params = new URLSearchParams("");
    expect(resolveChannelMode(params)).toBe("paid");
  });

  it("defaults to paid mode for an unrecognized mode value", () => {
    const params = new URLSearchParams("mode=something_else");
    expect(resolveChannelMode(params)).toBe("paid");
  });
});

describe("parseEmailModePrefill", () => {
  it("parses all firmographic fields from URL params", () => {
    const params = new URLSearchParams(
      "mode=email&company=Acme+Inc&industry=legal&state=CA&size=45&role=generalist",
    );
    const prefill = parseEmailModePrefill(params);
    expect(prefill.company).toBe("Acme Inc");
    expect(prefill.industry).toBe("legal");
    expect(prefill.state).toBe("CA");
    expect(prefill.size).toBe(45);
    expect(prefill.role).toBe("generalist");
  });

  it("ignores an invalid role value", () => {
    const params = new URLSearchParams("role=ceo");
    const prefill = parseEmailModePrefill(params);
    expect(prefill.role).toBeUndefined();
  });

  it("ignores an invalid industry value", () => {
    const params = new URLSearchParams("industry=spaceflight");
    const prefill = parseEmailModePrefill(params);
    expect(prefill.industry).toBeUndefined();
  });

  it("ignores a non-numeric size value", () => {
    const params = new URLSearchParams("size=lots");
    const prefill = parseEmailModePrefill(params);
    expect(prefill.size).toBeUndefined();
  });

  it("parses name and linkedin_url when present", () => {
    const params = new URLSearchParams(
      "name=Dana+Lee&linkedin_url=https%3A%2F%2Flinkedin.com%2Fin%2Fdanalee",
    );
    const prefill = parseEmailModePrefill(params);
    expect(prefill.name).toBe("Dana Lee");
    expect(prefill.linkedinUrl).toBe("https://linkedin.com/in/danalee");
  });

  it("treats blank name and linkedin_url as absent", () => {
    const params = new URLSearchParams("name=+&linkedin_url=+");
    const prefill = parseEmailModePrefill(params);
    expect(prefill.name).toBeUndefined();
    expect(prefill.linkedinUrl).toBeUndefined();
  });

  it("returns an empty prefill object for no params", () => {
    const prefill = parseEmailModePrefill(new URLSearchParams(""));
    expect(prefill.company).toBeUndefined();
    expect(prefill.state).toBeUndefined();
    expect(prefill.size).toBeUndefined();
    expect(prefill.role).toBeUndefined();
    expect(prefill.industry).toBeUndefined();
    expect(prefill.name).toBeUndefined();
    expect(prefill.linkedinUrl).toBeUndefined();
  });
});

describe("canAutoRun", () => {
  it("allows auto-run when a positive headcount (size) is present", () => {
    expect(canAutoRun({ size: 45 })).toBe(true);
  });

  it("blocks auto-run when size is absent", () => {
    expect(
      canAutoRun({ company: "Acme", state: "CA", role: "generalist" }),
    ).toBe(false);
  });

  it("blocks auto-run for a zero or negative size", () => {
    expect(canAutoRun({ size: 0 })).toBe(false);
    expect(canAutoRun({ size: -5 })).toBe(false);
  });

  it("blocks auto-run for an undefined prefill", () => {
    expect(canAutoRun(undefined)).toBe(false);
  });
});
