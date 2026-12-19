// @vitest-environment jsdom
import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LoanCalculator } from "@/app/[locale]/finance/loan/loan-calculator";
import { MortgageCalculator } from "@/app/[locale]/finance/mortgage/mortgage-calculator";
import { DueDateCalculator } from "@/app/[locale]/health/due-date/due-date-calculator";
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

const render = (ui: React.ReactElement) =>
  renderToString(
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>
  );

// A build-time default would put a YYYY-MM-DD in the static HTML.
describe("server render carries no build-time date", () => {
  it.each([
    ["loan", <LoanCalculator key="l" />],
    ["mortgage", <MortgageCalculator key="m" />],
    ["due-date", <DueDateCalculator key="d" />],
  ])("%s", (_name, ui) => {
    expect(render(ui)).not.toMatch(/value="\d{4}-\d{2}-\d{2}"/);
  });
});
