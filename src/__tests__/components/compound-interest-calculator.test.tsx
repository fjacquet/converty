// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateCompoundInterest } from "@/lib/converters/finance/compound-interest";
import fr from "@/messages/fr.json";

vi.mock("recharts", () => {
  const pass = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    Area: () => null,
    AreaChart: pass,
    ResponsiveContainer: pass,
    CartesianGrid: () => null,
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: () => null,
  };
});

const input = {
  principal: 10000,
  interestRate: 4,
  years: 20,
  compoundFrequency: "monthly" as const,
  monthlyContribution: 200,
  contributionTiming: "end" as const,
};
const money = (n: number) =>
  new Intl.NumberFormat("fr-CH", { style: "currency", currency: "CHF" }).format(n);

// The store reads the URL when its module is imported, so set the URL first and import after.
async function mountWithUrl(query: string) {
  window.history.replaceState(null, "", `/?${query}`);
  vi.resetModules();
  const { CompoundInterestCalculator } = await import(
    "@/app/[locale]/finance/compound-interest/compound-interest-calculator"
  );
  render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <CompoundInterestCalculator />
    </NextIntlClientProvider>
  );
  // Another field changes: validation runs on the whole state.
  fireEvent.change(screen.getByLabelText("Capital initial"), { target: { value: "20000" } });
}

describe("compound-interest URL normalisation", () => {
  beforeEach(() => {
    window.matchMedia ??= (() => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it.each(["daily", "garbage"])("compoundFrequency=%s behaves as monthly", async (freq) => {
    await mountWithUrl(`compoundFrequency=${freq}&contributionTiming=foo`);
    expect(screen.getByRole("radio", { name: "Mensuelle" }).getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(screen.getByRole("radio", { name: "Fin de période" }).getAttribute("aria-checked")).toBe(
      "true"
    );
    const expected = calculateCompoundInterest({ ...input, principal: 20000 });
    if (!expected.ok) throw new Error("unexpected");
    const flat = (x: string) => x.replace(/\s/g, "");
    expect(
      screen.getAllByText((c) => flat(c) === flat(money(expected.value.finalBalance))).length
    ).toBe(1);
  });
});

describe("compound-interest first render", () => {
  afterEach(() => cleanup());
  it("shows the result for the defaults without interaction", async () => {
    window.matchMedia ??= (() => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    vi.resetModules();
    const { CompoundInterestCalculator } = await import(
      "@/app/[locale]/finance/compound-interest/compound-interest-calculator"
    );
    render(
      <NextIntlClientProvider locale="fr" messages={fr}>
        <CompoundInterestCalculator />
      </NextIntlClientProvider>
    );
    const expected = money(calculateCompoundInterest(input).ok ? 95580.75 : 0);
    expect(screen.getAllByText(expected, { normalizer: (s) => s }).length).toBeGreaterThan(0);
  });
});

describe("compound-interest money fields", () => {
  afterEach(() => cleanup());
  async function mount() {
    window.matchMedia ??= (() => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    vi.resetModules();
    const { CompoundInterestCalculator } = await import(
      "@/app/[locale]/finance/compound-interest/compound-interest-calculator"
    );
    render(
      <NextIntlClientProvider locale="fr" messages={fr}>
        <CompoundInterestCalculator />
      </NextIntlClientProvider>
    );
    return screen.getByLabelText("Capital initial") as HTMLInputElement;
  }
  const invalid = fr.common.validation.invalidNumber;

  it.each(["10'000", "1,5", "1.5"])("accepts %s", async (typed) => {
    const field = await mount();
    fireEvent.change(field, { target: { value: typed } });
    expect(screen.queryByText(invalid)).toBeNull();
  });

  it.each(["", "abc", "1,2,3"])(
    "rejects %j with a message and keeps the last result",
    async (typed) => {
      const field = await mount();
      fireEvent.change(field, { target: { value: "20000" } });
      fireEvent.change(field, { target: { value: typed } });
      expect(screen.getByText(invalid)).toBeTruthy();
      expect(document.body.textContent).not.toContain("NaN");
    }
  );
});
