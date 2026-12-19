import { describe, expect, it } from "vitest";
import { calculateColumnBuckling } from "@/lib/converters/engineering/column-buckling";
import { val } from "../_helpers";

const base = {
  materialId: "",
  sectionId: "",
  length: 1,
  endCondition: "pinned-pinned" as const,
  axis: "x" as const,
  customArea: 1000,
  customMomentOfInertia: 1e5,
  customYoungsModulus: 200,
  customYieldStrength: 250,
};

describe("column-buckling reference cases", () => {
  it("W12x26 weak axis, A36, pinned 3 m: Euler load and AISC inelastic Fcr — source: Euler Pcr=pi^2EI/(KL)^2; AISC 360-16 §E3 eq. E3-2, section props AISC Shapes Database", () => {
    const r = val(
      calculateColumnBuckling({
        ...base,
        materialId: "steel-a36",
        sectionId: "w12x26",
        length: 3,
        axis: "y",
      })
    );
    expect(r.eulerLoad).toBeCloseTo(1579.31, 0); // kN
    expect(r.radiusOfGyration).toBeCloseTo(38.197, 2); // mm
    expect(r.slendernessRatio).toBeCloseTo(78.54, 1);
    expect(r.eulerStress).toBeCloseTo(319.99, 1); // MPa
    expect(r.bucklingMode).toBe("inelastic");
    expect(r.allowableStress).toBeCloseTo(180.27, 1); // Fcr = 0.658^(Fy/Fe) Fy
  });

  it("slender column KL/r=200 (E=200 GPa, Fy=250): elastic Fcr=0.877 Fe — source: AISC 360-16 §E3 eq. E3-3", () => {
    const r = val(calculateColumnBuckling({ ...base, length: 2 }));
    expect(r.slendernessRatio).toBeCloseTo(200, 6);
    expect(r.bucklingMode).toBe("elastic");
    expect(r.eulerStress).toBeCloseTo(49.348, 2);
    expect(r.allowableStress).toBeCloseTo(43.278, 2);
    expect(r.eulerLoad).toBeCloseTo(49.348, 2); // kN, A=1000 mm2
  });

  // v8-bug: elastic/inelastic limit uses pi*sqrt(2E/Fy)=125.7; AISC 360-16 §E3 limit is 4.71*sqrt(E/Fy)=133.2.
  // At KL/r=130 the code reports "elastic" (Fcr 102.4) while AISC says inelastic (Fcr 102.06).
  it.fails("KL/r=130, E=200 GPa, Fy=250 MPa is in the INELASTIC range — source: AISC 360-16 §E3 (KL/r <= 4.71 sqrt(E/Fy))", () => {
    const r = val(calculateColumnBuckling({ ...base, length: 1.3 }));
    expect(r.slendernessRatio).toBeCloseTo(130, 6);
    expect(r.bucklingMode).toBe("inelastic");
    expect(r.allowableStress).toBeCloseTo(102.063, 2);
  });

  // v8-bug: header cites AISC Table C-A-7.1 but uses the theoretical K (0.5/0.7/2.0);
  // AISC recommends design values 0.65 / 0.80 / 2.10 for the same end conditions.
  it.fails("fixed-fixed design K factor is 0.65 — source: AISC Steel Construction Manual Commentary Table C-A-7.1 (recommended design values)", () => {
    const r = val(calculateColumnBuckling({ ...base, endCondition: "fixed-fixed" }));
    expect(r.kFactor).toBe(0.65);
  });
});
