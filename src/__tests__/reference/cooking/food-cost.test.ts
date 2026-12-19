import { describe, expect, it } from "vitest";
import { calculateFoodCost, formatCurrency } from "@/lib/converters/cooking/food-cost";
import { val } from "../_helpers";

// Recipe costing: ingredient cost = unit price x quantity used (standard foodservice costing,
// e.g. NRA/ACF "as-purchased cost"); recomputed by hand.
const ings = [
  {
    id: "1",
    name: "Flour",
    costPerUnit: 2.4,
    unit: "kg" as const,
    amountUsed: 500,
    amountUnit: "g" as const,
  },
  {
    id: "2",
    name: "Olive oil",
    costPerUnit: 9.8,
    unit: "l" as const,
    amountUsed: 250,
    amountUnit: "ml" as const,
  },
  {
    id: "3",
    name: "Eggs",
    costPerUnit: 0.45,
    unit: "piece" as const,
    amountUsed: 3,
    amountUnit: "piece" as const,
  },
];

describe("food-cost reference cases", () => {
  it("500 g flour @ 2.40/kg + 250 ml oil @ 9.80/l + 3 eggs @ 0.45 = 5.00; 4 servings = 1.25 each — source: unit price x quantity (standard recipe costing)", () => {
    const r = val(
      calculateFoodCost({ recipeName: "Test", servings: 4, currency: "CHF", ingredients: ings })
    );
    const c = r.ingredientBreakdown.map((i) => i.cost);
    expect(c[0]).toBeCloseTo(1.2, 8);
    expect(c[1]).toBeCloseTo(2.45, 8);
    expect(c[2]).toBeCloseTo(1.35, 8);
    expect(r.totalCost).toBeCloseTo(5, 8);
    expect(r.costPerServing).toBeCloseTo(1.25, 8);
    expect(r.ingredientBreakdown[1].percentageOfTotal).toBeCloseTo(49, 6);
    expect(r.mostExpensiveIngredient).toBe("Olive oil");
    expect(r.leastExpensiveIngredient).toBe("Flour");
  });

  it("price per g, amount in kg: 1.5 kg @ 0.004/g = 6.00 — source: 1 kg = 1000 g", () => {
    const r = val(
      calculateFoodCost({
        recipeName: "T",
        servings: 1,
        currency: "EUR",
        ingredients: [
          {
            id: "1",
            name: "Rice",
            costPerUnit: 0.004,
            unit: "g",
            amountUsed: 1.5,
            amountUnit: "kg",
          },
        ],
      })
    );
    expect(r.totalCost).toBeCloseTo(6, 8);
  });

  it("weight price with volume amount is rejected (no density) — source: dimensional analysis", () => {
    const r = calculateFoodCost({
      recipeName: "T",
      servings: 1,
      currency: "USD",
      ingredients: [
        { id: "1", name: "Milk", costPerUnit: 1, unit: "kg", amountUsed: 1, amountUnit: "l" },
      ],
    });
    expect(r.ok).toBe(false);
  });

  it("currency formatting: CHF 5.00 / €1.25 — source: ISO 4217 codes", () => {
    expect(formatCurrency(5, "CHF")).toBe("CHF 5.00");
    expect(formatCurrency(1.25, "EUR")).toBe("€1.25");
  });
});
