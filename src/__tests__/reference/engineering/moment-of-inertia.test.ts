import { describe, expect, it } from "vitest";
import { calculateMomentOfInertia } from "@/lib/converters/engineering/moment-of-inertia";
import { val } from "../_helpers";

const IN4 = 416231.426; // mm4 per in4 (NIST SP 811: 1 in = 25.4 mm exactly)
const S = "Beer & Johnston, Mechanics of Materials, centroidal I of common shapes (Appendix)";

describe("moment-of-inertia reference cases", () => {
  it(`rectangle 100x200: Ix=bh^3/12, Iy=hb^3/12 — source: ${S}`, () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", width: 100, height: 200 }));
    expect(r.Ix).toBeCloseTo(66666666.667, 1);
    expect(r.Iy).toBeCloseTo(16666666.667, 1);
    expect(r.area).toBe(20000);
  });

  it(`circle d=100 and hollow circle 100/80: I=pi d^4/64 — source: ${S}`, () => {
    expect(val(calculateMomentOfInertia({ shape: "circle", diameter: 100 })).Ix).toBeCloseTo(
      4908738.52,
      0
    );
    expect(
      val(calculateMomentOfInertia({ shape: "hollow-circle", diameter: 100, innerDiameter: 80 })).Ix
    ).toBeCloseTo(2898119.22, 0);
  });

  it(`triangle b=120 h=180 about centroid: Ix=bh^3/36 — source: ${S}`, () => {
    const r = val(calculateMomentOfInertia({ shape: "triangle", width: 120, height: 180 }));
    expect(r.Ix).toBeCloseTo(19440000, 0);
    expect(r.Iy).toBeCloseTo(6480000, 0); // isosceles: hb^3/48
    expect(r.area).toBe(10800);
  });

  it(`I-beam depth 300, flange 150x15, web 10: Ix, Iy, A by subtraction — source: ${S}`, () => {
    const r = val(
      calculateMomentOfInertia({
        shape: "i-beam",
        depth: 300,
        flangeWidth: 150,
        flangeThickness: 15,
        webThickness: 10,
      })
    );
    expect(r.Ix).toBeCloseTo(107865000, 0);
    expect(r.Iy).toBeCloseTo(8460000, 0);
    expect(r.area).toBe(7200);
  });

  it(`parallel axis theorem: rectangle 100x200, axis 150 mm away, Ix' = Ic + A d^2 — source: ${S}`, () => {
    const r = val(
      calculateMomentOfInertia({ shape: "rectangle", width: 100, height: 200, offsetY: 150 })
    );
    expect(r.Ix).toBeCloseTo(516666666.667, 0);
  });

  it("W12x26 from AISC table: Ix=204 in4, A=7.65 in2 — source: AISC Steel Construction Manual Table 1-1", () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "w12x26" }));
    expect(r.Ix / IN4).toBeCloseTo(204, 0);
    expect(r.Iy / IN4).toBeCloseTo(17.3, 1);
    expect(r.area).toBeCloseTo(7.65 * 645.16, 1);
  });

  // v8-bug: channel Iy is taken about the middle of the bounding rectangle, not the centroid.
  // Channel d=100 b=50 tw=5 tf=8: centroid x=17.254 mm, centroidal Iy = 306,968 mm4; code returns a much larger value.
  it.fails(`channel 100x50, web 5, flange 8: centroidal Iy — source: parallel-axis theorem (python3 computation); ${S}`, () => {
    const r = val(
      calculateMomentOfInertia({
        shape: "channel",
        channelDepth: 100,
        channelWidth: 50,
        channelWebThickness: 5,
        channelFlangeThickness: 8,
      })
    );
    expect(r.Ix).toBeCloseTo(1944026.67, 0); // strong axis is right
    expect(r.Iy).toBeCloseTo(306967.9, -1);
    expect(r.centroidX).toBeCloseTo(17.254, 2);
  });

  // v8-bug: angle I is the sum of each leg about its own centre (not a common centroidal axis).
  // Equal angle 100x100x10 (no fillets): centroid 28.684 mm, Ix=Iy=1,800,044 mm4.
  it.fails(`angle 100x100x10: centroidal Ix=Iy=1.800e6 mm4 — source: parallel-axis theorem (python3); cf. EN 10056-1 L100x100x10 Ix=177 cm4 incl. fillets`, () => {
    const r = val(
      calculateMomentOfInertia({ shape: "angle", legWidth1: 100, legWidth2: 100, thickness: 10 })
    );
    expect(r.area).toBe(1900);
    expect(r.Ix).toBeCloseTo(1800043.86, -2);
    expect(r.Iy).toBeCloseTo(1800043.86, -2);
  });

  // v8-bug: HSS properties in beam-sections.json are wrong (Ix 185 in4 vs AISC 125 in4).
  it.fails("HSS8x8x1/2 Ix = 125 in4 — source: AISC Shapes Database v16 (also optimalbeam.com/steel-beam-sizes/aisc/hss-square/hss8x8x1-2)", () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "hss8x8x0-5" }));
    expect(r.Ix / IN4).toBeCloseTo(125, 0);
  });
  // v8-bug: Ix 75.1 in4 vs AISC 39.5 in4 (sharp-corner upper bound is only 42 in4).
  it.fails("HSS6x6x3/8 Ix = 39.5 in4 — source: AISC Shapes Database v16 (optimalbeam.com hss6x6x3-8)", () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "hss6x6x0-375" }));
    expect(r.Ix / IN4).toBeCloseTo(39.5, 0);
  });
  // v8-bug: Ix 373 in4 vs AISC 304 in4 (physical sharp-corner upper bound 324 in4).
  it.fails("HSS10x10x5/8 Ix = 304 in4 — source: AISC Shapes Database v16 (optimalbeam.com hss10x10x5-8)", () => {
    const r = val(
      calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "hss10x10x0-625" })
    );
    expect(r.Ix / IN4).toBeCloseTo(304, 0);
  });
  // v8-bug: Ix 615 in4 vs AISC 457 in4 (sharp-corner upper bound 476 in4).
  it.fails("HSS12x12x1/2 Ix = 457 in4 — source: AISC Shapes Database v16 (optimalbeam.com hss12x12x1-2)", () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "hss12x12x0-5" }));
    expect(r.Ix / IN4).toBeCloseTo(457, 0);
  });
  // v8-bug: Ix 15.0 in4 vs AISC 13.6 in4 for L5x5x5/8.
  it.fails("L5x5x5/8 Ix = 13.6 in4 — source: AISC Shapes Database v16 (optimalbeam.com angles/l5x5x5-8)", () => {
    const r = val(calculateMomentOfInertia({ shape: "rectangle", beamSectionId: "l5x5x0-625" }));
    expect(r.Ix / IN4).toBeCloseTo(13.6, 0);
  });
});
