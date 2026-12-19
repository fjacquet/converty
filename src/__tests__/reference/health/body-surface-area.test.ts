import { describe, expect, it } from "vitest";
import { calculateBodySurfaceArea } from "@/lib/converters/health/body-surface-area";
import { val } from "./_helpers";

describe("Body surface area reference cases (70 kg, 175 cm)", () => {
  const r = () => val(calculateBodySurfaceArea({ weight: 70, height: 175 }));
  it("Du Bois = 1.848 m2 — source: Du Bois & Du Bois, Arch Intern Med 1916;17:863", () => {
    expect(r().duBois).toBeCloseTo(1.8481, 3);
  });
  it("Mosteller = sqrt(70*175/3600) = 1.845 m2 — source: Mosteller, NEJM 1987;317:1098", () => {
    expect(r().mosteller).toBeCloseTo(1.8447, 3);
  });
  it("Haycock = 1.847 m2 — source: Haycock et al., J Pediatr 1978;93:62", () => {
    expect(r().haycock).toBeCloseTo(1.8468, 3);
  });
  it("Gehan-George = 1.854 m2 — source: Gehan & George, Cancer Chemother Rep 1970;54:225", () => {
    expect(r().gehanGeorge).toBeCloseTo(1.8539, 3);
  });
  // v8-bug: Boyd's formula takes weight in GRAMS (W^(0.7285-0.0188 log10 W), W in g). Code passes kg;
  // expected 1.851 m2, actual 0.0288 m2 (also drags `average` down to ~1.48 m2).
  it.fails("Boyd = 1.851 m2 (weight in grams) — source: Boyd E, The Growth of the Surface Area of the Human Body, 1935", () => {
    expect(r().boyd).toBeCloseTo(1.8507, 3);
  });
  it.fails("average of the five formulas stays near 1.85 m2 — source: values above", () => {
    expect(r().average).toBeCloseTo(1.8488, 2);
  });
});
