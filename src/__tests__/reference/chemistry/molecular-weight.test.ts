import { describe, expect, it } from "vitest";
import { calculateMolecularWeight } from "@/lib/converters/chemistry/molecular-weight";
import { val } from "../_helpers";

const mw = (formula: string) => val(calculateMolecularWeight({ formula }));

describe("molecular-weight reference cases", () => {
  it("H2O = 18.015, NaCl = 58.44, glucose C6H12O6 = 180.156 g/mol — source: IUPAC/CIAAW 2021 abridged standard atomic weights (ciaaw.org), summed independently in python3; PubChem CIDs 962, 5234, 5793", () => {
    expect(mw("H2O").molarMass).toBeCloseTo(18.015, 3);
    expect(mw("NaCl").molarMass).toBeCloseTo(58.44, 3);
    expect(mw("C6H12O6").molarMass).toBeCloseTo(180.156, 3);
  });

  it("parentheses and nesting: Ca(OH)2 = 74.092, Fe2(SO4)3 = 399.858 g/mol — source: IUPAC/CIAAW 2021 abridged standard atomic weights (ciaaw.org), summed independently in python3", () => {
    expect(mw("Ca(OH)2").molarMass).toBeCloseTo(74.092, 3);
    expect(mw("Fe2(SO4)3").molarMass).toBeCloseTo(399.858, 3);
  });

  it("hydrate CuSO4.5H2O = 249.677 g/mol, Cu = 25.45 % by mass — source: IUPAC/CIAAW 2021 abridged standard atomic weights (ciaaw.org), summed independently in python3", () => {
    const r = mw("CuSO4·5H2O");
    expect(r.molarMass).toBeCloseTo(249.677, 3);
    expect(r.elements.find((e) => e.symbol === "Cu")!.percentage).toBeCloseTo(25.451, 2);
    expect(mw("CuSO4.5H2O").molarMass).toBeCloseTo(249.677, 3);
  });

  it("complex salt K4[Fe(CN)6] = 368.345 g/mol (PubChem 368.35) — source: IUPAC/CIAAW 2021 abridged standard atomic weights (ciaaw.org), summed independently in python3", () => {
    expect(mw("K4[Fe(CN)6]").molarMass).toBeCloseTo(368.345, 3);
  });

  it("oxygen mass fraction of water = 88.81 % — source: IUPAC/CIAAW 2021 abridged standard atomic weights (ciaaw.org), summed independently in python3", () => {
    expect(mw("H2O").elements.find((e) => e.symbol === "O")!.percentage).toBeCloseTo(88.809, 2);
  });

  // v8-bug: a stray closing parenthesis is silently ignored: "H2O)Na" returns 18.015 (the Na is dropped)
  // instead of an invalid-formula error.
  it.fails("malformed formula with unmatched ')' is rejected — source: formula syntax (IUPAC Red Book IR-4)", () => {
    expect(calculateMolecularWeight({ formula: "H2O)Na" }).ok).toBe(false);
  });
});
