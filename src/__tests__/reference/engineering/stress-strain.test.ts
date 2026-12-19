import { describe, expect, it } from "vitest";
import { calculateStressStrain, getMaterialById } from "@/lib/converters/engineering/stress-strain";
import { val } from "../_helpers";

const base = {
  force: 50,
  area: 200,
  originalLength: 2000,
  changeInLength: 2.5,
  materialId: "",
  customYoungsModulus: 200,
  customYieldStrength: 250,
};

describe("stress-strain reference cases", () => {
  it("50 kN / 200 mm2 = 250 MPa, strain = sigma/E = 1.25e-3 — source: Beer & Johnston sigma=F/A, Hooke's law; NIST SP 811 psi", () => {
    const r = val(calculateStressStrain({ ...base, mode: "stress" }));
    expect(r.stress).toBeCloseTo(250, 6);
    expect(r.strain).toBeCloseTo(0.00125, 8);
    expect(r.safetyFactor).toBeCloseTo(1, 6);
    expect(r.stressUnits.psi).toBeCloseTo(36259.43, 0);
    expect(r.stressUnits.ksi).toBeCloseTo(36.2594, 3);
  });

  it("strain mode dL=2.5/2000 -> eps 1.25e-3, sigma=250 MPa, A992 SF=345/250 — source: Hooke's law; AISC A992 Fy=345 MPa", () => {
    const r = val(calculateStressStrain({ ...base, mode: "strain", materialId: "steel-a992" }));
    expect(r.strain).toBeCloseTo(0.00125, 8);
    expect(r.stress).toBeCloseTo(250, 6);
    expect(r.safetyFactor).toBeCloseTo(1.38, 6);
    expect(r.exceedsYield).toBe(false);
  });

  it("Young's modulus mode: 250 MPa / 1.25e-3 = 200 GPa — source: E = sigma/eps (steel ~200 GPa)", () => {
    expect(
      val(calculateStressStrain({ ...base, mode: "youngs-modulus" })).youngsModulus
    ).toBeCloseTo(200, 6);
  });

  // v8-bug: concrete E is ~18% above ACI: f'c 4000 psi (27.6 MPa) -> 24.7 GPa (code 29.2 GPa).
  it.fails("concrete f'c=4000 psi: Ec = 4700 sqrt(f'c) = 24.7 GPa (23-28 incl. density formula) — source: ACI 318-19 §19.2.2.1", () => {
    const e = getMaterialById("concrete-4000-psi")!.youngsModulus;
    expect(e).toBeGreaterThan(23);
    expect(e).toBeLessThan(28);
  });

  it("A36: E=200 GPa, Fy=250 MPa, Fu=400 MPa — source: ASTM A36 / AISC 360 Table 2-4", () => {
    const m = getMaterialById("steel-a36")!;
    expect([m.youngsModulus, m.yieldStrength, m.ultimateStrength]).toEqual([200, 250, 400]);
  });
});
