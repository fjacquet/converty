import { describe, expect, it } from "vitest";
import { calculatePipeFlow } from "@/lib/converters/engineering/pipe-flow";
import { val } from "../_helpers";

const custom = {
  pipeMaterialId: "",
  fluidId: "",
  customRoughness: 0,
  customDensity: 1000,
  customViscosity: 0.001,
};

describe("pipe-flow reference cases", () => {
  it("laminar flow, water 20C, D=10 mm, v=0.1 m/s, L=10 m: Hagen-Poiseuille dP=32 mu L v/D^2, f=64/Re — source: White, Fluid Mechanics §6.4", () => {
    const r = val(
      calculatePipeFlow({
        ...custom,
        diameter: 10,
        length: 10,
        velocity: 0.1,
        customDensity: 998.2,
        customViscosity: 0.001002,
      })
    );
    expect(r.reynoldsNumber).toBeCloseTo(996.208, 2);
    expect(r.flowRegime).toBe("laminar");
    expect(r.frictionFactor).toBeCloseTo(0.0642436, 6);
    expect(r.pressureDrop).toBeCloseTo(320.64, 1);
  });

  it("smooth pipe Re=1e5: Colebrook-White f = 0.017990 — source: Moody chart (f~0.018); Colebrook-White solved independently (python3 fixed-point)", () => {
    const r = val(calculatePipeFlow({ ...custom, diameter: 100, length: 1, velocity: 1 }));
    expect(r.reynoldsNumber).toBeCloseTo(1e5, 3);
    expect(r.flowRegime).toBe("turbulent");
    expect(r.frictionFactor).toBeCloseTo(0.0179898, 5);
  });

  it("Re=1e6, eps/D=0.001: Colebrook-White f = 0.019943 — source: Moody chart (f~0.0199-0.020); python3 fixed-point solution", () => {
    const r = val(
      calculatePipeFlow({ ...custom, diameter: 100, length: 1, velocity: 10, customRoughness: 0.1 })
    );
    expect(r.reynoldsNumber).toBeCloseTo(1e6, 2);
    expect(r.relativeRoughness).toBeCloseTo(0.001, 8);
    expect(r.frictionFactor).toBeCloseTo(0.0199435, 5);
  });

  it("water 20C in commercial steel (eps 0.045 mm) D=50 mm L=100 m v=2 m/s: dP, head, psi — source: Darcy-Weisbach + Colebrook (python3); NIST SP 811 psi", () => {
    const r = val(
      calculatePipeFlow({
        ...custom,
        pipeMaterialId: "commercial-steel",
        fluidId: "water-20c",
        diameter: 50,
        length: 100,
        velocity: 2,
      })
    );
    expect(r.reynoldsNumber).toBeCloseTo(99620.76, 0);
    expect(r.frictionFactor).toBeCloseTo(0.0218405, 5);
    expect(r.pressureDrop).toBeCloseTo(87204.9, -1);
    expect(r.pressureDropBar).toBeCloseTo(0.872049, 4);
    expect(r.headLoss).toBeCloseTo(8.90846, 3);
    expect(r.pressureUnits.psi).toBeCloseTo(12.648, 2);
    expect(r.flowRateLpm).toBeCloseTo(235.62, 1);
  });

  // v8-bug: pressureUnits.mH2O is the head of the CURRENT fluid (dP/(rho_fluid g)), not metres of water.
  // SAE 30 oil, D=50 mm, v=0.5, L=10 m: dP = 18,560 Pa -> 1.8926 mH2O (code: 2.1604).
  it.fails("pressure drop in metres of water uses 9806.65 Pa per mH2O — source: NIST SP 811 (conventional mH2O)", () => {
    const r = val(
      calculatePipeFlow({
        ...custom,
        pipeMaterialId: "pvc",
        fluidId: "sae-30-oil",
        diameter: 50,
        length: 10,
        velocity: 0.5,
      })
    );
    expect(r.pressureDrop).toBeCloseTo(18560, 0);
    expect(r.pressureUnits.mH2O).toBeCloseTo(1.8926, 3);
  });
});
