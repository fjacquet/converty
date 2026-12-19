// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { CookingUnitsCalculator } from "@/app/[locale]/cooking/cooking-units/cooking-units-calculator";
import fr from "@/messages/fr.json";
import { type CookingUnitsState, useCookingUnitsStore } from "@/stores/cooking-units-store";

function setup(state: Partial<CookingUnitsState>) {
  useCookingUnitsStore.setState(state);
  return render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <CookingUnitsCalculator />
    </NextIntlClientProvider>
  );
}

describe("CookingUnitsCalculator", () => {
  it("shows 0,001 L (not 1/8) for 1 ml, hero first, footnote and tasse in the grid", () => {
    const { container } = setup({ amount: 1, fromUnit: "ml", toUnit: "l", ingredientId: "" });
    const card = container.firstElementChild as HTMLElement;
    expect(card.firstElementChild?.getAttribute("aria-live")).toBe("polite");
    expect(card.firstElementChild?.textContent).toContain("0,001");
    expect(card.firstElementChild?.textContent).not.toContain("1/8");
    expect(card.textContent).toContain("c. à soupe");
    expect(card.textContent).toContain("tasse");
    expect(card.textContent).toContain("tasse 240 ml (21 CFR 101.9).");
  });

  it("accepts a decimal comma and steps with +", () => {
    setup({ amount: 1, fromUnit: "cup", toUnit: "ml", ingredientId: "" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "1,5" } });
    expect(useCookingUnitsStore.getState().amount).toBe(1.5);
    act(() => {
      fireEvent.click(screen.getByLabelText("Augmenter la quantité"));
    });
    expect(useCookingUnitsStore.getState().amount).toBe(1.75);
  });
});
