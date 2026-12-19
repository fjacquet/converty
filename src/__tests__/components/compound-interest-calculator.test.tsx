// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import {
  CompoundInterestCalculator,
  normalise,
} from "@/app/[locale]/finance/compound-interest/compound-interest-calculator";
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

describe("compound-interest URL normalisation", () => {
  it("renders Mensuelle selected for compoundFrequency=daily in the URL", () => {
    window.history.replaceState(null, "", "/?compoundFrequency=daily&contributionTiming=foo");
    window.matchMedia ??= (() => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    render(
      <NextIntlClientProvider locale="fr" messages={fr}>
        <CompoundInterestCalculator />
      </NextIntlClientProvider>
    );
    expect(screen.getByRole("radio", { name: "Mensuelle" }).getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(screen.getByRole("radio", { name: "Fin de période" }).getAttribute("aria-checked")).toBe(
      "true"
    );
  });

  it("computes unsupported frequency/timing as monthly/end", () => {
    const hidden = {
      ...input,
      compoundFrequency: "daily" as never,
      contributionTiming: "x" as never,
    };
    const n = normalise(hidden);
    expect(n.compoundFrequency).toBe("monthly");
    expect(n.contributionTiming).toBe("end");
    expect(calculateCompoundInterest(n)).toEqual(calculateCompoundInterest(input));
  });
});
