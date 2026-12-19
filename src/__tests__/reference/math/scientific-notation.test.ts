import { describe, expect, it } from "vitest";
import { calculateScientificNotation } from "@/lib/converters/math/scientific-notation";
import { val } from "../_helpers";

describe("scientific-notation reference", () => {
  it("123456 = 1.23456 × 10^5 — source: https://en.wikipedia.org/wiki/Scientific_notation", () => {
    const r = val(calculateScientificNotation({ mode: "toScientific", number: 123456 }));
    expect(r.mantissa).toBeCloseTo(1.23456, 9);
    expect(r.exponent).toBe(5);
  });
  it("0.00045 = 4.5 × 10^-4 — source: https://www.mathsisfun.com/numbers/scientific-notation.html", () => {
    const r = val(calculateScientificNotation({ mode: "toScientific", number: 0.00045 }));
    expect(r.mantissa).toBeCloseTo(4.5, 9);
    expect(r.exponent).toBe(-4);
  });
  it("12345 engineering notation = 12.345 × 10^3 — source: https://en.wikipedia.org/wiki/Engineering_notation", () => {
    expect(
      val(calculateScientificNotation({ mode: "toScientific", number: 12345 })).engineeringNotation
    ).toMatch(/12\.345\d*\s*(×|x|e)\s*(10\^?)?3/i);
  });
  it("6.022e23 → standard 6.022e23 — source: Avogadro https://physics.nist.gov/cgi-bin/cuu/Value?na", () => {
    expect(
      val(calculateScientificNotation({ mode: "fromScientific", mantissa: 6.022, exponent: 23 }))
        .standardForm
    ).toBeCloseTo(6.022e23, -10);
  });
  it("(3×10^4)×(2×10^3) = 6×10^7 — source: https://www.mathsisfun.com/numbers/scientific-notation.html", () => {
    const r = val(
      calculateScientificNotation({
        mode: "operation",
        mantissa: 3,
        exponent: 4,
        mantissa2: 2,
        exponent2: 3,
        operation: "multiply",
      })
    );
    expect(r.operationResult?.mantissa).toBeCloseTo(6, 9);
    expect(r.operationResult?.exponent).toBe(7);
  });
  it("(6×10^4)+(5×10^3) = 6.5×10^4 — source: align exponents then add", () => {
    const r = val(
      calculateScientificNotation({
        mode: "operation",
        mantissa: 6,
        exponent: 4,
        mantissa2: 5,
        exponent2: 3,
        operation: "add",
      })
    );
    expect(r.operationResult?.standardForm).toBeCloseTo(65000, 6);
    expect(r.operationResult?.exponent).toBe(4);
  });
  it("(8×10^5)÷(4×10^2) = 2×10^3 — source: https://www.mathsisfun.com/numbers/scientific-notation.html", () => {
    const r = val(
      calculateScientificNotation({
        mode: "operation",
        mantissa: 8,
        exponent: 5,
        mantissa2: 4,
        exponent2: 2,
        operation: "divide",
      })
    );
    expect(r.operationResult?.mantissa).toBeCloseTo(2, 9);
    expect(r.operationResult?.exponent).toBe(3);
  });
});
