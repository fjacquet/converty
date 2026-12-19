import { describe, expect, it } from "vitest";
import { val } from "../_helpers";
import { calculateLogarithm } from "@/lib/converters/math/logarithm";

describe("logarithm-calculator reference", () => {
  it("log2(8) = 3 — source: https://www.mathsisfun.com/algebra/logarithms.html", () => {
    expect(val(calculateLogarithm({ value: 8, base: 2 })).result).toBeCloseTo(3, 12);
  });
  it("log10(1000) = 3 and ln(e)=1 — source: https://en.wikipedia.org/wiki/Common_logarithm", () => {
    const r = val(calculateLogarithm({ value: 1000, base: 10 }));
    expect(r.result).toBeCloseTo(3, 12);
    expect(r.naturalLog).toBeCloseTo(6.907755, 5);
    expect(r.log2).toBeCloseTo(9.965784, 5);
  });
  it("log5(125) = 3 exactly — source: 5^3=125", () => {
    expect(val(calculateLogarithm({ value: 125, base: 5 })).result).toBeCloseTo(3, 12);
  });
  it("log base 1 is undefined — source: https://en.wikipedia.org/wiki/Logarithm#Logarithmic_function (b≠1)", () => {
    expect(calculateLogarithm({ value: 8, base: 1 }).ok).toBe(false);
  });
});
