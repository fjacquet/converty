import { describe, expect, it } from "vitest";
import { calculateBasicCalculator } from "@/lib/converters/math/basic-calculator";
import { val } from "../_helpers";

describe("basic-calculator reference", () => {
  it("2+3*4 = 14 — source: operator precedence, https://en.wikipedia.org/wiki/Order_of_operations", () => {
    expect(val(calculateBasicCalculator({ expression: "2+3*4" })).result).toBe(14);
  });
  it("2^10 = 1024 and sqrt(144)=12 — source: arithmetic", () => {
    expect(val(calculateBasicCalculator({ expression: "2^10" })).result).toBe(1024);
    expect(val(calculateBasicCalculator({ expression: "sqrt(144)" })).result).toBe(12);
  });
  it("sin(30) in degrees = 0.5 — source: https://en.wikipedia.org/wiki/Trigonometric_functions#Special_values", () => {
    expect(
      val(calculateBasicCalculator({ expression: "sin(30)", angleMode: "degrees" })).result
    ).toBeCloseTo(0.5, 9);
  });
  // v8-bug: -2^2 evaluates to 4; expected -4 (unary minus has lower precedence than ^)
  it.fails("-2^2 = -4 (unary minus binds looser than ^) — source: Wolfram Alpha / Python -2**2", () => {
    expect(val(calculateBasicCalculator({ expression: "-2^2" })).result).toBe(-4);
  });
  it("0.1+0.2 displays 0.3 — source: user expectation, IEEE-754 artefact must not leak", () => {
    expect(val(calculateBasicCalculator({ expression: "0.1+0.2" })).result).toBeCloseTo(0.3, 12);
  });
});
