// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { compressToEncodedURIComponent } from "lz-string";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { convertInRange } from "@/app/[locale]/health/bmi/bmi-calculator";
import fr from "@/messages/fr.json";

async function mount(search = "") {
  window.history.replaceState(null, "", `/${search}`);
  vi.resetModules();
  const { BMICalculator } = await import("@/app/[locale]/health/bmi/bmi-calculator");
  return render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <BMICalculator />
    </NextIntlClientProvider>
  );
}
const share = (v: object) => `?z=${compressToEncodedURIComponent(JSON.stringify(v))}`;
const hero = () => document.querySelector("[data-result-hero]") as HTMLElement;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("bmi unit switch", () => {
  it("200 kg stays within the lb slider", () => {
    expect(convertInRange(200, "kg", "lb", [66, 440])).toBeLessThanOrEqual(440);
  });
  it("220 cm to in and back stays within 220", () => {
    const inches = convertInRange(220, "cm", "in", [39, 87]);
    expect(convertInRange(inches, "in", "cm", [100, 220])).toBeLessThanOrEqual(220);
  });
  it("39 in stays within the cm slider", () => {
    expect(convertInRange(39, "in", "cm", [100, 220])).toBeGreaterThanOrEqual(100);
  });
});

describe("bmi page", () => {
  it("shows 22,86 for 70 kg / 175 cm on first render", async () => {
    await mount();
    expect(hero().textContent).toContain("22,86");
  });

  it("restores a shared link and keeps it", async () => {
    vi.useFakeTimers();
    const z = share({ system: "metric", weight: 100, height: 180 });
    await mount(z);
    expect(hero().textContent).toContain("30,86");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(window.location.search).toBe(z);
  });

  it("an unknown system in the link behaves as metric", async () => {
    await mount(share({ system: "stone", weight: 70, height: 175 }));
    expect(screen.getByRole("radio", { name: /kg/ }).getAttribute("aria-checked")).toBe("true");
  });

  it("an inherited key in the link ('constructor') behaves as metric", async () => {
    await mount(share({ system: "constructor", weight: 70, height: 175 }));
    expect(screen.getByRole("radio", { name: /kg/ }).getAttribute("aria-checked")).toBe("true");
    expect(hero().textContent).toContain("22,86");
  });

  it("an inherited key in the link ('__proto__') behaves as metric", async () => {
    await mount(share({ system: "__proto__", weight: 70, height: 175 }));
    expect(screen.getByRole("radio", { name: /kg/ }).getAttribute("aria-checked")).toBe("true");
    expect(hero().textContent).toContain("22,86");
  });

  it("switching to imperial converts the inputs and writes the link", async () => {
    vi.useFakeTimers();
    await mount();
    fireEvent.click(screen.getByRole("radio", { name: /lb/ }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(window.location.search).toContain("?z=");
    expect(hero().textContent).toContain("22,");
  });
});
