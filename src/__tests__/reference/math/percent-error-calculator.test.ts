import { describe, expect, it } from "vitest";
import { calculatePercentError } from "@/lib/converters/math/percent-error";
import { val } from "../_helpers";

describe("percent-error-calculator reference", () => {
  it("experimental 9.8 theoretical 9.81 → 0.1019% — source: |E-T|/|T|×100 https://www.mathsisfun.com/numbers/percentage-error.html", () => {
    expect(
      val(calculatePercentError({ experimental: 9.8, theoretical: 9.81 })).percentError
    ).toBeCloseTo(0.1019, 3);
  });
  it("measured 48 true 50 → 4% — source: https://www.mathsisfun.com/numbers/percentage-error.html", () => {
    const r = val(calculatePercentError({ experimental: 48, theoretical: 50 }));
    expect(r.percentError).toBeCloseTo(4, 9);
    expect(r.absoluteError).toBeCloseTo(2, 9);
    expect(r.relativeError).toBeCloseTo(0.04, 9);
  });
  it("theoretical 0 is undefined — source: division by zero", () => {
    expect(calculatePercentError({ experimental: 1, theoretical: 0 }).ok).toBe(false);
  });
});
