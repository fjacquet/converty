import { describe, expect, it } from "vitest";
import { calculateStoichiometry } from "@/lib/converters/chemistry/stoichiometry";
import { val } from "../_helpers";

describe("stoichiometry reference cases", () => {
  it("2H2 + O2 -> 2H2O with 10.0 g H2 and 10.0 g O2: O2 limiting, 11.26 g H2O — source: classic limiting-reagent problem (LibreTexts); IUPAC 2021 masses via python3", () => {
    const r = val(
      calculateStoichiometry({ equation: "2H2 + O2 -> 2H2O", reactantMasses: { H2: 10, O2: 10 } })
    );
    expect(r.limitingReactant).toBe("O2");
    expect(r.products[0].massProduced).toBeCloseTo(11.2601, 3);
    expect(r.products[0].molesProduced).toBeCloseTo(0.62504, 4);
  });

  it("N2 + 3H2 -> 2NH3 with 28 g N2 and 6 g H2: H2 limiting (0.992 vs 0.9995), 33.79 g NH3 — source: Haber process stoichiometry, python3", () => {
    const r = val(
      calculateStoichiometry({ equation: "N2 + 3H2 -> 2NH3", reactantMasses: { N2: 28, H2: 6 } })
    );
    expect(r.limitingReactant).toBe("H2");
    expect(r.products[0].massProduced).toBeCloseTo(33.7917, 2);
    expect(r.reactants.find((x) => x.formula === "N2")!.molesRequired).toBeCloseTo(0.99206, 4);
  });

  // v8-bug: an unbalanced equation (H2 + O2 -> H2O) is accepted and yields numbers with no warning
  // (isEquationBalanced is a placeholder returning true). Expected: rejected or flagged.
  it.fails("unbalanced equation H2 + O2 -> H2O is rejected — source: law of conservation of mass (atoms balance O: 2 != 1)", () => {
    expect(
      calculateStoichiometry({ equation: "H2 + O2 -> H2O", reactantMasses: { H2: 4, O2: 32 } }).ok
    ).toBe(false);
  });
});
