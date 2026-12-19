// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { todayLocalISO } from "@/lib/utils/format";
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

// The converter barrel pulls next-intl navigation, which cannot resolve next/navigation here.
vi.mock("@/components/converter", () => ({
  InputField: ({ id, value }: { id: string; value: string }) => (
    <input id={id} value={value} readOnly />
  ),
  ResultGrid: () => null,
}));

describe("loan start date default", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("is today after mount and the URL stays empty", async () => {
    vi.resetModules();
    const { LoanCalculator } = await import("@/app/[locale]/finance/loan/loan-calculator");
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <LoanCalculator />
      </NextIntlClientProvider>
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });
    const input = container.querySelector<HTMLInputElement>("#startDate");
    expect(input?.value).toBe(todayLocalISO());
    expect(window.location.search).toBe("");
  });
});
