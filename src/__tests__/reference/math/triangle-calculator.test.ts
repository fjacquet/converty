import { describe, expect, it } from "vitest";
import { calculateTriangle } from "@/lib/converters/math/triangle";
import { val } from "../_helpers";

describe("triangle-calculator reference", () => {
  it("3-4-5: area 6, perimeter 12, angles 36.87/53.13/90, inradius 1, circumradius 2.5 — source: https://en.wikipedia.org/wiki/Right_triangle, r=(a+b-c)/2, R=c/2", () => {
    const r = val(calculateTriangle({ mode: "sides", sideA: 3, sideB: 4, sideC: 5 }));
    expect(r.area).toBeCloseTo(6, 9);
    expect(r.perimeter).toBeCloseTo(12, 9);
    expect(r.angleA).toBeCloseTo(36.8699, 3);
    expect(r.angleB).toBeCloseTo(53.1301, 3);
    expect(r.angleC).toBeCloseTo(90, 6);
    expect(r.inradius).toBeCloseTo(1, 9);
    expect(r.circumradius).toBeCloseTo(2.5, 9);
    expect(r.angleType.toLowerCase()).toContain("right");
  });
  it("3-4-5 medians: m_a=√(2b²+2c²-a²)/2=4.272, m_c=2.5; altitudes h_c=2.4 — source: https://en.wikipedia.org/wiki/Median_(geometry)#Formulas_involving_the_medians", () => {
    const r = val(calculateTriangle({ mode: "sides", sideA: 3, sideB: 4, sideC: 5 }));
    expect(r.medianA).toBeCloseTo(4.272, 3);
    expect(r.medianC).toBeCloseTo(2.5, 9);
    expect(r.altitudeC).toBeCloseTo(2.4, 9);
  });
  it("Heron: 13-14-15 area 84 — source: https://en.wikipedia.org/wiki/Heron%27s_formula", () => {
    expect(
      val(calculateTriangle({ mode: "sides", sideA: 13, sideB: 14, sideC: 15 })).area
    ).toBeCloseTo(84, 9);
  });
  it("SAS a=5 b=7 C=49° → c=5.3 (law of cosines 5.2999) — source: https://www.mathsisfun.com/algebra/trig-cosine-law.html", () => {
    const r = val(calculateTriangle({ mode: "sasAngle", sideA: 5, sideB: 7, angleC: 49 }));
    expect(r.sideC).toBeCloseTo(5.3, 1);
  });
  it("SAS obtuse: a=3 b=4 C=120° → c=√37=6.0828, A=25.28°, B=34.72° — source: law of cosines/sines, python", () => {
    const r = val(calculateTriangle({ mode: "sasAngle", sideA: 3, sideB: 4, angleC: 120 }));
    expect(r.sideC).toBeCloseTo(6.0828, 4);
    expect(r.angleA).toBeCloseTo(25.285, 3);
    expect(r.angleB).toBeCloseTo(34.715, 3);
  });
  it("ASA A=40 B=60 c=10 → C=80, a=6.526, b=8.794 — source: law of sines https://www.mathsisfun.com/algebra/trig-sine-law.html", () => {
    const r = val(calculateTriangle({ mode: "asaAngles", angleA: 40, angleB: 60, sideC: 10 }));
    expect(r.angleC).toBeCloseTo(80, 9);
    expect(r.sideA).toBeCloseTo(6.527, 3);
    expect(r.sideB).toBeCloseTo(8.7939, 3);
  });
  it("AAS A=30 B=70 a=5 → b=9.397, c=9.848 — source: law of sines, python", () => {
    const r = val(calculateTriangle({ mode: "aasAngles", angleA: 30, angleB: 70, sideA: 5 }));
    expect(r.sideB).toBeCloseTo(9.3969, 3);
    expect(r.sideC).toBeCloseTo(9.8481, 3);
  });
  it("1-2-3 degenerate → invalid — source: triangle inequality", () => {
    expect(calculateTriangle({ mode: "sides", sideA: 1, sideB: 2, sideC: 3 }).ok).toBe(false);
  });
});
