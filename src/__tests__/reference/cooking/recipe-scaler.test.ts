import { describe, expect, it } from "vitest";
import { scaleRecipe } from "@/lib/converters/cooking/recipe-scaler";
import { val } from "../_helpers";

const ing = (amount: number, unit: string) => ({
  id: "1",
  name: "x",
  amount,
  unit,
  type: "standard" as const,
});
const scale = (original: number, desired: number, i: ReturnType<typeof ing>) =>
  val(
    scaleRecipe({
      recipeName: "r",
      originalServings: original,
      desiredServings: desired,
      ingredients: [i],
    })
  );

describe("recipe-scaler reference cases", () => {
  it("linear scaling 4 -> 6 servings: 2 cup -> 3 cup, 250 g -> 375 g, factor 1.5 — source: proportional scaling (arithmetic)", () => {
    const a = scale(4, 6, ing(2, "cup"));
    expect(a.scaledIngredients[0].scaledAmount).toBeCloseTo(3, 8);
    expect(a.baseFactor).toBeCloseTo(1.5, 8);
    expect(scale(4, 6, ing(250, "g")).scaledIngredients[0].scaledAmountDisplay).toBe("375 g");
  });

  it("halving: 1 1/2 cup -> 3/4 cup; 1/4 tsp x 0.5 = 1/8 tsp; 1 cup x 2.5 = 2 1/2 cup — source: arithmetic; US kitchen fractions", () => {
    expect(scale(4, 2, ing(1.5, "cup")).scaledIngredients[0].scaledAmountFractional).toContain(
      "3/4"
    );
    expect(scale(4, 2, ing(0.25, "tsp")).scaledIngredients[0].scaledAmountFractional).toContain(
      "1/8"
    );
    expect(scale(4, 10, ing(1, "cup")).scaledIngredients[0].scaledAmountFractional).toContain(
      "2 1/2"
    );
  });

  // Fixed in #34 (was "1/8 tsp"): below 1/16 no fraction is shown, the decimal is.
  it("0.5 tsp scaled by 1/16 (0.031 tsp) is not shown as 1/8 tsp — source: arithmetic 0.5 x 4/64", () => {
    const s = scale(64, 4, ing(0.5, "tsp")).scaledIngredients[0];
    expect(s.scaledAmount).toBeCloseTo(0.03125, 8);
    expect(s.scaledAmountFractional).toBeNull();
  });
});
