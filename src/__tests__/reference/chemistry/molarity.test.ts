import { describe, expect, it } from "vitest";
import { calculateMolarity } from "@/lib/converters/chemistry/molarity";
import { val } from "../_helpers";

describe("molarity reference cases (M = n/V = m/(Mw V))", () => {
  it("58.44 g NaCl in 1 L = 1.000 M — source: IUPAC Gold Book 'amount concentration'; Mw NaCl 58.44", () => {
    const r = val(
      calculateMolarity({
        mode: "mass-volume",
        mass: 58.44,
        molecularWeight: 58.44,
        volume: 1,
        volumeUnit: "L",
      })
    );
    expect(r.molarity).toBeCloseTo(1, 8);
    expect(r.concentrationUnits.mM).toBeCloseTo(1000, 5);
  });

  it("4.0 g NaOH (40.0 g/mol) in 250 mL = 0.400 M — source: M = m/(Mw V), python3", () => {
    const r = val(
      calculateMolarity({
        mode: "mass-volume",
        mass: 4,
        molecularWeight: 40,
        volume: 250,
        volumeUnit: "mL",
      })
    );
    expect(r.volumeL).toBeCloseTo(0.25, 10);
    expect(r.molarity).toBeCloseTo(0.4, 8);
  });

  it("0.005 mol in 500 uL = 10 M; 2 mmol in 2 L = 1 mM — source: M = n/V", () => {
    expect(
      val(calculateMolarity({ mode: "moles-volume", moles: 0.005, volume: 500, volumeUnit: "µL" }))
        .molarity
    ).toBeCloseTo(10, 6);
    const r = val(
      calculateMolarity({ mode: "moles-volume", moles: 0.002, volume: 2, volumeUnit: "L" })
    );
    expect(r.concentrationUnits.mM).toBeCloseTo(1, 8);
    expect(r.concentrationUnits.µM).toBeCloseTo(1000, 6);
  });
});
