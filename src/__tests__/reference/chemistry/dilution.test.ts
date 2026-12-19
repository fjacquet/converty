import { describe, expect, it } from "vitest";
import { calculateDilution } from "@/lib/converters/chemistry/dilution";
import { val } from "../_helpers";

const SRC = "C1V1 = C2V2 (LibreTexts Chemistry, Dilution; textbook stock-solution example)";

describe("dilution reference cases", () => {
  it(`12 M stock -> 500 mL of 1.0 M: V1 = 41.667 mL, solvent 458.333 mL, factor 12 — source: ${SRC}`, () => {
    const r = val(
      calculateDilution({
        mode: "find-V1",
        initialMolarity: 12,
        finalMolarity: 1,
        finalVolume: 500,
        finalVolumeUnit: "mL",
      })
    );
    expect(r.initialVolumeL * 1000).toBeCloseTo(41.6667, 3);
    expect(r.solventVolumeL * 1000).toBeCloseTo(458.3333, 3);
    expect(r.dilutionFactor).toBeCloseTo(12, 8);
    expect(r.formattedSolvent).toBe("458.333 mL");
  });

  it(`25 mL of 2.0 M diluted to 100 mL: M2 = 0.5 M — source: ${SRC}`, () => {
    const r = val(
      calculateDilution({
        mode: "find-M2",
        initialMolarity: 2,
        initialVolume: 25,
        initialVolumeUnit: "mL",
        finalVolume: 100,
        finalVolumeUnit: "mL",
      })
    );
    expect(r.finalMolarity).toBeCloseTo(0.5, 8);
    expect(r.solventVolumeL * 1000).toBeCloseTo(75, 6);
  });

  it(`10 mL of 6.0 M diluted to 0.5 M: V2 = 120 mL — source: ${SRC}`, () => {
    const r = val(
      calculateDilution({
        mode: "find-V2",
        initialMolarity: 6,
        initialVolume: 10,
        initialVolumeUnit: "mL",
        finalMolarity: 0.5,
      })
    );
    expect(r.finalVolumeL * 1000).toBeCloseTo(120, 6);
  });
});
