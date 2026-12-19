// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { compressToEncodedURIComponent } from "lz-string";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { todayLocalISO } from "@/lib/utils/format";
import en from "@/messages/en.json";

// The converter barrel pulls next-intl navigation, which cannot resolve next/navigation here.
vi.mock("@/components/converter", () => ({ InputField: () => null, ResultGrid: () => null }));

async function mount(search: string) {
  window.history.replaceState(null, "", `/${search}`);
  vi.resetModules();
  const { OvulationCalculatorComponent } = await import(
    "@/app/[locale]/health/ovulation-calculator/ovulation-calculator-component"
  );
  const { container } = render(
    <NextIntlClientProvider locale="en" messages={en}>
      <OvulationCalculatorComponent />
    </NextIntlClientProvider>
  );
  await act(async () => {
    await new Promise((r) => setTimeout(r, 400)); // past the 150 ms url-sync debounce
  });
  return container.querySelector<HTMLInputElement>('input[type="date"]')!;
}

describe("ovulation default date", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("shows today after mount and leaves the URL untouched", async () => {
    const input = await mount("");
    expect(input.value).toBe(todayLocalISO());
    expect(window.location.search).toBe("");
  });

  it("a ?z= link keeps its own date", async () => {
    const z = compressToEncodedURIComponent(
      JSON.stringify({ lastPeriodDate: "2024-03-10", cycleLength: "28" })
    );
    const input = await mount(`?z=${z}`);
    expect(input.value).toBe("2024-03-10");
  });
});
