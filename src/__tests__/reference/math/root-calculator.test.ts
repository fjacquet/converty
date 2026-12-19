import { describe, expect, it } from "vitest";
import { val } from "../_helpers";
import { calculateRoot } from "@/lib/converters/math/root";

describe("root-calculator reference", () => {
  it("√144 = 12 — source: https://oeis.org/A000290 (perfect squares)", () => {
    const r = val(calculateRoot({ radicand: 144, index: 2 }));
    expect(r.result).toBeCloseTo(12, 12);
    expect(r.isRational).toBe(true);
  });
  it("∛27 = 3 and ∛-8 = -2 — source: https://en.wikipedia.org/wiki/Cube_root", () => {
    expect(val(calculateRoot({ radicand: 27, index: 3 })).result).toBeCloseTo(3, 12);
    expect(val(calculateRoot({ radicand: -8, index: 3 })).result).toBeCloseTo(-2, 12);
  });
  it("√50 = 5√2 ≈ 7.0711 — source: https://www.mathsisfun.com/numbers/simplify-square-roots.html", () => {
    const r = val(calculateRoot({ radicand: 50, index: 2 }));
    expect(r.result).toBeCloseTo(7.0711, 4);
    expect(r.simplified).toEqual({ coefficient: 5, radicand: 2 });
    expect(r.isRational).toBe(false);
  });
  it("4th root of 81 = 3; 5th root of 32 = 2 — source: arithmetic", () => {
    expect(val(calculateRoot({ radicand: 81, index: 4 })).result).toBeCloseTo(3, 12);
    expect(val(calculateRoot({ radicand: 32, index: 5 })).result).toBeCloseTo(2, 12);
  });
  it("even root of a negative is not real — source: https://en.wikipedia.org/wiki/Square_root#Square_roots_of_negative_numbers", () => {
    expect(calculateRoot({ radicand: -4, index: 2 }).ok).toBe(false);
  });
  it("√0.25 = 0.5 rational 1/2 — source: arithmetic", () => {
    const r = val(calculateRoot({ radicand: 0.25, index: 2 }));
    expect(r.result).toBeCloseTo(0.5, 12);
  });
});
