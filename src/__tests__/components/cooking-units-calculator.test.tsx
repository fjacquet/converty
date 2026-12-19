// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { compressToEncodedURIComponent } from "lz-string";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import fr from "@/messages/fr.json";

// Stores are module singletons: reset modules so each test starts from its own URL.
async function mount(search = "") {
  window.history.replaceState(null, "", `/${search}`);
  vi.resetModules();
  const { CookingUnitsCalculator } = await import(
    "@/app/[locale]/cooking/cooking-units/cooking-units-calculator"
  );
  const { useCookingUnitsStore } = await import("@/stores/cooking-units-store");
  const view = render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <CookingUnitsCalculator />
    </NextIntlClientProvider>
  );
  return { ...view, store: useCookingUnitsStore };
}
const share = (v: object) => `?z=${compressToEncodedURIComponent(JSON.stringify(v))}`;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("CookingUnitsCalculator", () => {
  it("shows the first result without interaction and no inner card", async () => {
    const { container } = await mount();
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("border");
    expect(root.firstElementChild?.textContent).toContain("0,004167");
    expect(root.firstElementChild?.textContent).not.toContain("—");
  });

  it("shows 0,001 L (not 1/8) for 1 ml, hero first, footnote and tasse in the grid", async () => {
    const { container, store } = await mount();
    act(() =>
      store.getState().setValues({ amount: 1, fromUnit: "ml", toUnit: "l", ingredientId: "" })
    );
    const card = container.firstElementChild as HTMLElement;
    expect(card.firstElementChild?.getAttribute("aria-live")).toBe("polite");
    expect(card.firstElementChild?.textContent).toContain("0,001");
    expect(card.firstElementChild?.textContent).not.toContain("1/8");
    expect(card.textContent).toContain("c. à soupe");
    expect(card.textContent).toContain("tasse");
    expect(card.textContent).toContain("tasse 240 ml (21 CFR 101.9).");
  });

  it("accepts a decimal comma and steps with +", async () => {
    const { store } = await mount(share({ amount: 1, fromUnit: "cup", toUnit: "ml" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "1,5" } });
    expect(store.getState().values.amount).toBe(1.5);
    act(() => {
      fireEvent.click(screen.getByLabelText("Augmenter la quantité"));
    });
    expect(store.getState().values.amount).toBe(1.75);
  });

  it("restores every input from a share link and keeps the link", async () => {
    vi.useFakeTimers();
    const z = share({ amount: 3, fromUnit: "tbsp", toUnit: "ml" });
    const { store } = await mount(z);
    expect(store.getState().values).toMatchObject({ amount: 3, fromUnit: "tbsp", toUnit: "ml" });
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("3");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(window.location.search).toBe(z);
  });

  it("falls back to the default for an unknown unit in the link", async () => {
    const { store } = await mount("?fromUnit=furlong&amount=2");
    expect(store.getState().values).toMatchObject({ amount: 2, fromUnit: "ml" });
  });
});
