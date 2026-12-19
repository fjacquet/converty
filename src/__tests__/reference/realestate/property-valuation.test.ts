import { describe, it } from "vitest";

// Not testable against an external authority: the valuation is a heuristic (regional CHF/m2 table x age/condition multipliers +
// flat feature bonuses, +-15% range) with no published formula. Price table accuracy is reported in the PR as a misleading-display item.
describe("property-valuation reference", () => {
  it.todo("no authoritative formula exists for this heuristic estimator");
});
