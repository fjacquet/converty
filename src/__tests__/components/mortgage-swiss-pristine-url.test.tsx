// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import en from "@/messages/en.json";

vi.mock("recharts", () => {
  const pass = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    Area: () => null,
    AreaChart: pass,
    Pie: () => null,
    PieChart: pass,
    Cell: () => null,
    Legend: () => null,
    ResponsiveContainer: pass,
    CartesianGrid: () => null,
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: () => null,
  };
});

vi.mock("@/components/converter/currency-selector", () => ({
  CurrencySelector: () => null,
  formatCurrencyValue: (v: number) => String(v),
}));

describe("mortgage-swiss URL sync", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.history.replaceState(null, "", "/");
  });

  it("does not write the URL on a pristine mount but does after a user edit", async () => {
    vi.useFakeTimers();
    vi.resetModules();
    const { MortgageSwissCalculator } = await import(
      "@/app/[locale]/realestate/mortgage-swiss/mortgage-swiss-calculator"
    );
    const { useSwissMortgageStore } = await import("@/stores/mortgage-swiss-store");
    const replace = vi.spyOn(window.history, "replaceState");
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <MortgageSwissCalculator />
      </NextIntlClientProvider>
    );
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(replace).not.toHaveBeenCalled();

    await act(async () => {
      useSwissMortgageStore.getState().setLoanTerm(20);
      vi.advanceTimersByTime(1000);
    });
    expect(replace).toHaveBeenCalled();
  });
});
