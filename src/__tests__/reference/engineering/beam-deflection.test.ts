import { describe, expect, it } from "vitest";
import { calculateBeamDeflection } from "@/lib/converters/engineering/beam-deflection";
import { val } from "../_helpers";

// Expected values: closed-form beam tables (Roark's Formulas for Stress and Strain, Table 8.1;
// AISC Steel Construction Manual Table 3-23), evaluated independently with python3.
const AISC = "AISC Steel Construction Manual Table 3-23 / Roark Table 8.1";

describe("beam-deflection reference cases", () => {
  it(`simply supported, central point load P=10kN L=4m E=200GPa I=8e7mm4 — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "simply-supported",
        loadType: "point-load",
        length: 4,
        momentOfInertia: 8e7,
        youngsModulus: 200,
        pointLoad: 10,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(0.833333, 4); // PL^3/48EI
    expect(r.maxMoment).toBeCloseTo(10, 6); // PL/4
    expect(r.maxShear).toBeCloseTo(5, 6);
    expect(r.slopeAtEnds.left).toBeCloseTo(0.000625, 7); // PL^2/16EI
  });

  it(`simply supported, UDL w=5kN/m L=6m E=200GPa I=2e8mm4 — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "simply-supported",
        loadType: "distributed-load",
        length: 6,
        momentOfInertia: 2e8,
        youngsModulus: 200,
        distributedLoad: 5,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(2.109375, 5); // 5wL^4/384EI
    expect(r.maxMoment).toBeCloseTo(22.5, 6); // wL^2/8
    expect(r.maxShear).toBeCloseTo(15, 6);
    // central ordinate of the plotted curve must equal the maximum
    expect(r.deflectionCurve[10].y).toBeCloseTo(2.109375, 4);
  });

  it(`cantilever UDL w=5kN/m L=3m E=200GPa I=1e8mm4 — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "cantilever",
        loadType: "distributed-load",
        length: 3,
        momentOfInertia: 1e8,
        youngsModulus: 200,
        distributedLoad: 5,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(2.53125, 5); // wL^4/8EI
    expect(r.maxMoment).toBeCloseTo(22.5, 6);
    expect(r.maxShear).toBeCloseTo(15, 6);
  });

  // v8-bug: cantilever deflection curve is mirrored — it is the max (2.53 mm) at x=0 (fixed end)
  // instead of x=L; expected y(0)=0 and y(L)=wL^4/8EI.
  it.fails(`cantilever UDL deflection curve: 0 at fixed end, max at free end — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "cantilever",
        loadType: "distributed-load",
        length: 3,
        momentOfInertia: 1e8,
        youngsModulus: 200,
        distributedLoad: 5,
      })
    );
    expect(r.deflectionCurve[0].y).toBeCloseTo(0, 6);
    expect(r.deflectionCurve[20].y).toBeCloseTo(2.53125, 4);
  });

  // v8-bug: cantilever point-load curve gives -PL^3/6EI at x=0 and 0 at the free end;
  // expected y(0)=0, y(L)=PL^3/3EI = 3.4722 mm.
  it.fails(`cantilever point load deflection curve: y(L)=PL^3/3EI — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "cantilever",
        loadType: "point-load",
        length: 2.5,
        momentOfInertia: 1.5e8,
        youngsModulus: 200,
        pointLoad: 20,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(3.472222, 4);
    expect(r.maxMoment).toBeCloseTo(50, 6);
    expect(r.deflectionCurve[20].y).toBeCloseTo(3.472222, 3);
  });

  it(`fixed-fixed central point load P=30kN L=5m E=200GPa I=4e8mm4 — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "fixed-fixed",
        loadType: "point-load",
        length: 5,
        momentOfInertia: 4e8,
        youngsModulus: 200,
        pointLoad: 30,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(0.244141, 5); // PL^3/192EI
    expect(r.maxMoment).toBeCloseTo(18.75, 6); // PL/8
  });

  // v8-bug: fixed-fixed deflection curves are 1/16 of the true shape (centre = 0.0153 mm vs 0.2441 mm).
  it.fails(`fixed-fixed point load plotted centre deflection equals PL^3/192EI — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "fixed-fixed",
        loadType: "point-load",
        length: 5,
        momentOfInertia: 4e8,
        youngsModulus: 200,
        pointLoad: 30,
      })
    );
    expect(r.deflectionCurve[10].y).toBeCloseTo(0.244141, 4);
  });

  // v8-bug: same 1/16 error for fixed-fixed UDL: centre of curve should be wL^4/384EI = 0.2170 mm.
  it.fails(`fixed-fixed UDL plotted centre deflection equals wL^4/384EI — source: ${AISC}`, () => {
    const r = val(
      calculateBeamDeflection({
        beamType: "fixed-fixed",
        loadType: "distributed-load",
        length: 5,
        momentOfInertia: 3e8,
        youngsModulus: 200,
        distributedLoad: 8,
      })
    );
    expect(r.maxDeflection).toBeCloseTo(0.217014, 5);
    expect(r.maxMoment).toBeCloseTo(16.666667, 5); // wL^2/12 at supports
    expect(r.deflectionCurve[10].y).toBeCloseTo(0.217014, 4);
  });
});
