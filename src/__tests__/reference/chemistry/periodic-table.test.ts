import { describe, expect, it } from "vitest";
import {
  getAllElements,
  getBySymbol,
  getElementById,
  searchElements,
} from "@/lib/converters/chemistry/periodic-table-lookup";

// Source: IUPAC Periodic Table of the Elements (2021) / CIAAW abridged atomic weights.
describe("periodic-table reference cases (IUPAC)", () => {
  it("118 elements, Z=1 H ... Z=118 Og — source: IUPAC periodic table", () => {
    const all = getAllElements();
    expect(all).toHaveLength(118);
    expect(getElementById(1)!.symbol).toBe("H");
    expect(getElementById(118)!.symbol).toBe("Og");
  });

  it("Fe: Z 26, 55.845, group 8, period 4, d-block, transition metal — source: IUPAC 2021 abridged atomic weights", () => {
    const fe = getBySymbol("Fe")!;
    expect(fe.atomicNumber).toBe(26);
    expect(fe.atomicMass).toBeCloseTo(55.845, 3);
    expect([fe.group, fe.period, fe.block, fe.category]).toEqual([8, 4, "d", "transition metal"]);
  });

  it("standard atomic weights: C 12.011, N 14.007, O 15.999, Na 22.990, Cl 35.45, Au 196.97, Pb 207.2 — source: CIAAW 2021 abridged", () => {
    const w = (s: string) => getBySymbol(s)!.atomicMass;
    expect(w("C")).toBeCloseTo(12.011, 3);
    expect(w("N")).toBeCloseTo(14.007, 3);
    expect(w("O")).toBeCloseTo(15.999, 3);
    expect(w("Na")).toBeCloseTo(22.99, 3);
    expect(w("Cl")).toBeCloseTo(35.45, 2);
    expect(w("Au")).toBeCloseTo(196.97, 2);
    expect(w("Pb")).toBeCloseTo(207.2, 1);
  });

  it("search 'sodium' finds Na (Z=11); He is a noble gas in group 18, period 1 — source: IUPAC periodic table", () => {
    expect(searchElements("sodium").some((r) => r.element.symbol === "Na")).toBe(true);
    const he = getBySymbol("He")!;
    expect([he.group, he.period, he.category]).toEqual([18, 1, "noble gas"]);
  });
});
