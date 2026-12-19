import { describe, expect, it } from "vitest";
import { calculatePh } from "@/lib/converters/chemistry/ph-calculator";
import { val } from "../_helpers";

describe("ph-calculator reference cases", () => {
  it("pH from [H+]: 1e-3 M -> pH 3, pOH 11, [OH-] 1e-11; pH 7.4 -> [H+] 3.981e-8 — source: IUPAC pH definition, Kw=1e-14 at 25 C", () => {
    const a = val(calculatePh({ mode: "from-h-concentration", hConcentration: 1e-3 }));
    expect(a.ph).toBeCloseTo(3, 10);
    expect(a.poh).toBeCloseTo(11, 10);
    expect(a.ohConcentration).toBeCloseTo(1e-11, 16);
    const b = val(calculatePh({ mode: "from-ph", ph: 7.4 }));
    expect(b.hConcentration).toBeCloseTo(3.981072e-8, 13);
  });

  it("strong acid 0.01 M HCl pH 2; strong base 0.01 M NaOH pH 12 — source: standard general-chemistry result", () => {
    expect(val(calculatePh({ mode: "strong-acid", concentration: 0.01 })).ph).toBeCloseTo(2, 10);
    expect(val(calculatePh({ mode: "strong-base", concentration: 0.01 })).ph).toBeCloseTo(12, 10);
  });

  it("acetic acid 0.1 M (pKa 4.76) pH 2.88; NH3 0.1 M (pKb 4.75) pH 11.12 — source: exact quadratic solution (python3); CRC Handbook pKa 4.76 / pKb 4.75", () => {
    expect(
      val(calculatePh({ mode: "weak-acid", concentration: 0.1, compound: "ch3cooh" })).ph
    ).toBeCloseTo(2.883, 1);
    expect(
      val(calculatePh({ mode: "weak-base", concentration: 0.1, compound: "nh3" })).ph
    ).toBeCloseTo(11.122, 1);
  });

  it("Henderson-Hasselbalch acetate buffer [A-]=0.2, [HA]=0.1, pKa 4.76 -> pH 5.061 — source: Henderson-Hasselbalch equation", () => {
    expect(
      val(
        calculatePh({
          mode: "buffer",
          compound: "ch3cooh",
          acidConcentration: 0.1,
          baseConcentration: 0.2,
        })
      ).ph
    ).toBeCloseTo(5.061, 3);
  });

  // v8-bug: 1e-8 M HCl returns pH 8.00 ("basic"); water autoionisation gives pH 6.978 (acidic).
  it.fails("strong acid 1e-8 M HCl: pH 6.978, not 8 — source: charge balance [H+] = (C + sqrt(C^2 + 4Kw))/2 (LibreTexts, 'pH of very dilute acids')", () => {
    const r = val(calculatePh({ mode: "strong-acid", concentration: 1e-8 }));
    expect(r.ph).toBeCloseTo(6.978, 2);
    expect(r.solutionType).toBe("acidic");
  });

  // v8-bug: weak-acid uses [H+]=sqrt(Ka C) without checking validity: Ka=1e-3, C=1e-4 gives pH 3.50 with
  // [H+] (3.2e-4) > C (1e-4) which is impossible; exact quadratic gives pH 4.04.
  it.fails("weak acid pKa 3, C=1e-4 M: pH 4.04 (exact quadratic) — source: Ka = x^2/(C-x), python3; LibreTexts 'weak acid approximation 5% rule'", () => {
    const r = val(calculatePh({ mode: "weak-acid", concentration: 1e-4, pka: 3 }));
    expect(r.ph).toBeCloseTo(4.038, 1);
  });
});
