import { describe, expect, it } from "vitest";
import { todayLocalISO } from "@/lib/utils/format";
import { useSwissMortgageStore } from "@/stores/mortgage-swiss-store";

describe("swiss mortgage store start date", () => {
  it("has no build-time date initially (set to today after mount by the component)", () => {
    expect(useSwissMortgageStore.getState().startDate).toBe("");
  });

  it("reset restores today, not a blank date", () => {
    useSwissMortgageStore.getState().reset();
    expect(useSwissMortgageStore.getState().startDate).toBe(todayLocalISO());
  });
});
