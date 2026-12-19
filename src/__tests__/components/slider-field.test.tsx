// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { parseLocaleNumber, SliderField } from "@/components/converter/slider-field";
import fr from "@/messages/fr.json";

const fmt = (n: number) => String(n);

function setup(onValueChange = vi.fn()) {
  render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <SliderField
        id="hr"
        label="Rythme"
        value={60}
        min={30}
        max={200}
        formatValue={fmt}
        onValueChange={onValueChange}
      />
    </NextIntlClientProvider>
  );
  return onValueChange;
}

describe("SliderField", () => {
  it("parses a decimal comma", () => {
    expect(parseLocaleNumber("1,5")).toBe(1.5);
    expect(parseLocaleNumber("1'234.5")).toBe(1234.5);
    expect(parseLocaleNumber("")).toBeNull();
    expect(parseLocaleNumber("abc")).toBeNull();
  });
  it("rejects out-of-range input", () => {
    const fn = setup();
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "500" } });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Saisissez une valeur entre 30 et 200")).toBeTruthy();
    expect(fn).not.toHaveBeenCalled();
  });
  it("slider and field stay in sync", () => {
    const fn = setup();
    fireEvent.change(document.querySelector("input[type=range]") as HTMLInputElement, {
      target: { value: "80" },
    });
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(fmt(80));
    expect(fn).toHaveBeenCalledWith(80);
  });
});
