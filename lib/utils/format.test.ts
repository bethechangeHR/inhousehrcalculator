import { describe, it, expect } from "vitest";
import { roundUpToNearestThousand, formatCurrencyThousands } from "./format";

describe("roundUpToNearestThousand", () => {
  it("rounds up a non-round value, e.g. 62905 to 63000", () => {
    expect(roundUpToNearestThousand(62905)).toBe(63000);
  });

  it("never rounds down, even by a cent", () => {
    expect(roundUpToNearestThousand(63000.01)).toBe(64000);
  });

  it("leaves an already-round value unchanged", () => {
    expect(roundUpToNearestThousand(63000)).toBe(63000);
  });
});

describe("formatCurrencyThousands", () => {
  it("formats a rounded value as an easy-to-read K figure", () => {
    expect(formatCurrencyThousands(63000)).toBe("$63K");
  });

  it("formats a large value correctly", () => {
    expect(formatCurrencyThousands(266000)).toBe("$266K");
  });
});
