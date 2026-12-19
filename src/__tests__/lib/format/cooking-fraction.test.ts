import { describe, expect, it } from "vitest";
import { toCookingFraction } from "@/lib/format/cooking-fraction";

describe("toCookingFraction", () => {
  it.each([
    [0.25, "cup", "1/4"],
    [2.5, "cup", "2 1/2"],
    [0.333, "tbsp", "1/3"],
    [1, "tsp", "1"],
  ])("%d %s → %s", (v, u, s) => expect(toCookingFraction(v, u)).toBe(s));

  it.each([
    [0.001, "l"],
    [0.5, "kg"],
    [3, "pincée"],
    [0.03, "cup"],
  ])("%d %s → null", (v, u) => expect(toCookingFraction(v, u)).toBeNull());
});
