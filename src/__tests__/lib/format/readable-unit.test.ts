import { describe, expect, it } from "vitest";
import { toReadableUnit, UNIT_FAMILIES } from "@/lib/format/readable-unit";

describe("toReadableUnit", () => {
  it("0.001 l → 1 ml", () =>
    expect(toReadableUnit(0.001, "l", UNIT_FAMILIES.volume)).toEqual({
      value: expect.closeTo(1, 9),
      unit: "ml",
    }));
  it("0.00003 g → 0.03 mg", () =>
    expect(toReadableUnit(0.00003, "g", UNIT_FAMILIES.mass)).toEqual({
      value: expect.closeTo(0.03, 9),
      unit: "mg",
    }));
  it("0.5 l → null", () => expect(toReadableUnit(0.5, "l", UNIT_FAMILIES.volume)).toBeNull());
  it("25000 m → 25 km", () =>
    expect(toReadableUnit(25000, "m", UNIT_FAMILIES.length)).toEqual({
      value: expect.closeTo(25, 9),
      unit: "km",
    }));
  it("-0.004 l keeps sign", () =>
    expect(toReadableUnit(-0.004, "l", UNIT_FAMILIES.volume)).toEqual({
      value: expect.closeTo(-4, 9),
      unit: "ml",
    }));
  it("offset units excluded", () => expect(toReadableUnit(0.001, "degC", ["degC"])).toBeNull());
  it("0 → null", () => expect(toReadableUnit(0, "l", UNIT_FAMILIES.volume)).toBeNull());
});
