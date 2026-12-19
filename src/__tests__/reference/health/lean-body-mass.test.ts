import { describe, expect, it } from "vitest";
import { calculateLeanBodyMass } from "@/lib/converters/health/lean-body-mass";
import { val } from "./_helpers";

describe("Lean body mass reference cases", () => {
  it("male 80 kg 180 cm: Boer 61.42, James 62.72, Hume 57.79 — source: Boer 1984 Am J Physiol 247:F632; James 1976 MRC; Hume 1966 J Clin Pathol 19:389", () => {
    const r = val(calculateLeanBodyMass({ gender: "male", weight: 80, height: 180 }));
    expect(r.boerFormula).toBeCloseTo(61.42, 2);
    expect(r.jamesFormula).toBeCloseTo(62.716, 2);
    expect(r.humeFormula).toBeCloseTo(57.787, 2);
  });
  it("female 60 kg 165 cm: Boer 44.87, James 44.63, Hume 43.44 — same sources", () => {
    const r = val(calculateLeanBodyMass({ gender: "female", weight: 60, height: 165 }));
    expect(r.boerFormula).toBeCloseTo(44.865, 2);
    expect(r.jamesFormula).toBeCloseTo(44.63, 2);
    expect(r.humeFormula).toBeCloseTo(43.44, 2);
  });
});
