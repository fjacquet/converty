import { describe, expect, it } from "vitest";
import { calculateUnitConversion } from "@/lib/converters/engineering/unit-converter";
import { val } from "../_helpers";

// Factors: NIST Special Publication 811 (2008), Appendix B.
const conv = (categoryId: string, fromUnit: string, toUnit: string, value = 1) =>
  val(calculateUnitConversion({ categoryId, fromUnit, toUnit, value })).result;

describe("engineering-unit-converter reference cases (NIST SP 811)", () => {
  it("pressure: 1 psi = 6894.757 Pa, 1 atm = 14.69595 psi, 1 bar = 14.50377 psi, 1 mmHg = 133.3224 Pa, 1 ksi = 6.894757 MPa — source: NIST SP 811", () => {
    expect(conv("pressure", "psi", "Pa")).toBeCloseTo(6894.757293, 3);
    expect(conv("pressure", "atm", "psi")).toBeCloseTo(14.695949, 5);
    expect(conv("pressure", "bar", "psi")).toBeCloseTo(14.503774, 5);
    expect(conv("pressure", "mmHg", "Pa")).toBeCloseTo(133.322387, 4);
    expect(conv("pressure", "ksi", "MPa")).toBeCloseTo(6.894757, 5);
  });

  it("force/torque: 1 lbf = 4.448222 N, 1 kgf = 9.80665 N, 1 lbf-ft = 1.355818 N m — source: NIST SP 811", () => {
    expect(conv("force", "lbf", "N")).toBeCloseTo(4.4482216, 6);
    expect(conv("force", "kip", "kN")).toBeCloseTo(4.4482216, 6);
    expect(conv("force", "kgf", "N")).toBeCloseTo(9.80665, 6);
    expect(conv("torque", "lbf-ft", "Nm")).toBeCloseTo(1.3558179, 6);
    expect(conv("torque", "lbf-in", "Nm")).toBeCloseTo(0.1129848, 6);
  });

  it("length/area/mass: 1 mi = 1609.344 m, 1 acre = 4046.856 m2, 1 lb = 0.45359237 kg, 1 oz = 28.34952 g, 1 slug = 14.5939 kg — source: NIST SP 811", () => {
    expect(conv("length", "mi", "m")).toBeCloseTo(1609.344, 6);
    expect(conv("area", "acre", "m2")).toBeCloseTo(4046.8564224, 6);
    expect(conv("area", "ft2", "m2")).toBeCloseTo(0.09290304, 8);
    expect(conv("mass", "lb", "kg")).toBeCloseTo(0.45359237, 8);
    expect(conv("mass", "oz", "g")).toBeCloseTo(28.349523125, 6);
    expect(conv("mass", "slug", "kg")).toBeCloseTo(14.593903, 5);
    expect(conv("mass", "ton-us", "kg")).toBeCloseTo(907.18474, 5);
  });

  it("1 in4 = 416231.4 mm4, 1 ft4 = 8.630975e9 mm4, 1 in3 = 16387.06 mm3, 1 lb/ft3 = 16.01846 kg/m3 — source: exact inch = 25.4 mm (NIST SP 811)", () => {
    expect(conv("momentOfInertia", "in4", "mm4")).toBeCloseTo(416231.4256, 2);
    expect(conv("momentOfInertia", "ft4", "mm4") / 8.630975e9).toBeCloseTo(1, 6);
    expect(conv("sectionModulus", "in3", "mm3")).toBeCloseTo(16387.064, 3);
    expect(conv("density", "lb/ft3", "kg/m3")).toBeCloseTo(16.018463, 5);
    expect(conv("density", "lb/in3", "kg/m3")).toBeCloseTo(27679.905, 2);
  });
});
