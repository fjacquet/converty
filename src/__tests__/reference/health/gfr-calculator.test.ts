import { describe, expect, it } from "vitest";
import { calculateGfr } from "@/lib/converters/health/gfr-calculator";
import { val } from "./_helpers";

const EPI =
  "CKD-EPI 2021 race-free, Inker et al. NEJM 2021;385:1737; https://www.kidney.org/professionals/gfr_calculator";
const CG = "Cockcroft & Gault, Nephron 1976;16:31";
const KDIGO =
  "KDIGO 2012 CKD guideline (G1 >=90, G2 60-89, G3a 45-59, G3b 30-44, G4 15-29, G5 <15)";

describe("GFR reference cases", () => {
  it(`male 50 y, creatinine 1.0 mg/dL = 91.7 mL/min/1.73m2, G1 — source: ${EPI}`, () => {
    const r = val(
      calculateGfr({
        creatinine: 1.0,
        creatinineUnit: "mgdl",
        age: 50,
        gender: "male",
        race: "other",
      })
    );
    expect(r.egfrCkdEpi).toBeCloseTo(91.69, 1);
    expect(r.stageKey).toBe("stage1");
  });
  it(`female 60 y, creatinine 0.7 = 98.9 — source: ${EPI}`, () => {
    expect(
      val(
        calculateGfr({
          creatinine: 0.7,
          creatinineUnit: "mgdl",
          age: 60,
          gender: "female",
          race: "other",
        })
      ).egfrCkdEpi
    ).toBeCloseTo(98.95, 1);
  });
  it(`male 70 y, creatinine 1.9 = 37.5, stage G3b — source: ${EPI}; ${KDIGO}`, () => {
    const r = val(
      calculateGfr({
        creatinine: 1.9,
        creatinineUnit: "mgdl",
        age: 70,
        gender: "male",
        race: "other",
      })
    );
    expect(r.egfrCkdEpi).toBeCloseTo(37.48, 1);
    expect(r.stageKey).toBe("stage3b");
  });
  it(`88.4 umol/L = 1.0 mg/dL — source: ${EPI} (SI conversion 88.4)`, () => {
    expect(
      val(
        calculateGfr({
          creatinine: 88.4,
          creatinineUnit: "umol",
          age: 50,
          gender: "male",
          race: "other",
        })
      ).egfrCkdEpi
    ).toBeCloseTo(91.69, 1);
  });
  it(`CKD-EPI 2021 ignores race — source: ${EPI}`, () => {
    const a = val(
      calculateGfr({
        creatinine: 1.4,
        creatinineUnit: "mgdl",
        age: 45,
        gender: "male",
        race: "black",
      })
    );
    const b = val(
      calculateGfr({
        creatinine: 1.4,
        creatinineUnit: "mgdl",
        age: 45,
        gender: "male",
        race: "other",
      })
    );
    expect(a.egfrCkdEpi).toBe(b.egfrCkdEpi);
  });
  it(`Cockcroft-Gault male 50 y 80 kg Cr 1.0 = 100.0 mL/min; female 60 y 65 kg Cr 1.2 = 51.2 — source: ${CG}`, () => {
    expect(
      val(
        calculateGfr({
          creatinine: 1.0,
          creatinineUnit: "mgdl",
          age: 50,
          gender: "male",
          race: "other",
          weight: 80,
        })
      ).egfrCockcroftGault
    ).toBeCloseTo(100.0, 1);
    expect(
      val(
        calculateGfr({
          creatinine: 1.2,
          creatinineUnit: "mgdl",
          age: 60,
          gender: "female",
          race: "other",
          weight: 65,
        })
      ).egfrCockcroftGault
    ).toBeCloseTo(51.16, 1);
  });
  it(`stage boundaries (G2 60-89, G3a 45-59, G4 15-29, G5 <15) — source: ${KDIGO}`, () => {
    const st = (cr: number) =>
      val(
        calculateGfr({
          creatinine: cr,
          creatinineUnit: "mgdl",
          age: 50,
          gender: "male",
          race: "other",
        })
      ).stageKey;
    expect(st(1.2)).toBe("stage2"); // ~68
    expect(st(1.5)).toBe("stage3a"); // ~50
    expect(st(3.0)).toBe("stage4"); // ~24
    expect(st(6.0)).toBe("stage5"); // ~10
  });
  // v8-bug: the MDRD value shown to users still carries the race multiplier (x1.212). NKF/ASN Task Force 2021
  // (https://www.kidney.org/news/nkf-and-asn-task-force-recommends-new-race-free-egfr-equation) recommends removing race from all eGFR reporting.
  it.fails(`eGFR output must not depend on race (MDRD still x1.212) — source: NKF-ASN Task Force 2021, ${EPI}`, () => {
    const a = val(
      calculateGfr({
        creatinine: 1.4,
        creatinineUnit: "mgdl",
        age: 45,
        gender: "male",
        race: "black",
      })
    );
    const b = val(
      calculateGfr({
        creatinine: 1.4,
        creatinineUnit: "mgdl",
        age: 45,
        gender: "male",
        race: "other",
      })
    );
    expect(a.egfrMdrd).toBe(b.egfrMdrd);
  });
});
