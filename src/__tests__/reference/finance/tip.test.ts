import { describe, expect, it } from "vitest";
import { calculateTip } from "@/lib/converters/finance/tip";
import { unwrap } from "../_helpers";

// tip = bill x pct; split evenly. Arithmetic.
describe("tip reference", () => {
  it("bill 85.50 at 18% = tip 15.39, total 100.89 — source: arithmetic (python Decimal)", () => {
    const v = unwrap(calculateTip({ billAmount: 85.5, tipPercentage: 18, numberOfPeople: 1 }));
    expect(v.tipAmount).toBe(15.39);
    expect(v.totalAmount).toBe(100.89);
  });

  it("split 4 ways: 25.22 each (100.89/4 = 25.2225), tip 3.85 each — source: arithmetic", () => {
    const v = unwrap(calculateTip({ billAmount: 85.5, tipPercentage: 18, numberOfPeople: 4 }));
    expect(v.totalPerPerson).toBe(25.22);
    expect(v.tipPerPerson).toBe(3.85);
  });

  it("20% on 50 = 10, total 60 — source: arithmetic", () => {
    const v = unwrap(calculateTip({ billAmount: 50, tipPercentage: 20, numberOfPeople: 2 }));
    expect(v.tipAmount).toBe(10);
    expect(v.totalPerPerson).toBe(30);
  });
});
