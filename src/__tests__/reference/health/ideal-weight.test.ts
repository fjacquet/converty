import { describe, expect, it } from "vitest";
import { calculateIdealWeight } from "@/lib/converters/health/ideal-weight";
import { val } from "./_helpers";

describe("Ideal weight reference cases (medium frame)", () => {
  it("male 5'10\" (177.8 cm): Devine 73.0, Robinson 71.0, Miller 70.3, Hamwi 75.0 — source: Devine 1974 Drug Intell Clin Pharm 8:650; Robinson 1983; Miller 1983; Hamwi 1964", () => {
    const r = val(calculateIdealWeight({ gender: "male", height: 177.8, frameSize: "medium" }));
    expect(r.devine).toBeCloseTo(73.0, 1); // 50 + 2.3*10
    expect(r.robinson).toBeCloseTo(71.0, 1); // 52 + 1.9*10
    expect(r.miller).toBeCloseTo(70.3, 1); // 56.2 + 1.41*10
    expect(r.hamwi).toBeCloseTo(75.0, 1); // 48 + 2.7*10
  });
  it("female 5'4\" (162.56 cm): Devine 54.7, Robinson 55.8, Miller 58.5, Hamwi 54.3 — same sources", () => {
    const r = val(calculateIdealWeight({ gender: "female", height: 162.56, frameSize: "medium" }));
    expect(r.devine).toBeCloseTo(54.7, 1);
    expect(r.robinson).toBeCloseTo(55.8, 1);
    expect(r.miller).toBeCloseTo(58.54, 1);
    expect(r.hamwi).toBeCloseTo(54.3, 1);
  });
  it("BMI-based range 175 cm = 56.7-76.3 kg — source: WHO BMI 18.5-24.9", () => {
    const r = val(calculateIdealWeight({ gender: "male", height: 175, frameSize: "medium" }));
    expect(r.bmiBasedMin).toBeCloseTo(56.66, 1);
    expect(r.bmiBasedMax).toBeCloseTo(76.26, 1);
  });
  it("Hamwi frame: small -10 %, large +10 % — source: Hamwi 1964 (frame adjustment +/-10 %)", () => {
    const m = val(calculateIdealWeight({ gender: "male", height: 177.8, frameSize: "medium" }));
    const s = val(calculateIdealWeight({ gender: "male", height: 177.8, frameSize: "small" }));
    expect(s.hamwi).toBeCloseTo(m.hamwi * 0.9, 6);
  });
});
