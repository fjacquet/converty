"use client";

import { useLocale, useTranslations } from "next-intl";
import { BreakdownBar } from "@/components/converter/breakdown-bar";
import { NumberField } from "@/components/converter/number-field";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { SliderField } from "@/components/converter/slider-field";
import { TimeSeriesChart } from "@/components/converter/time-series-chart";
import { type Locale, localeFormats } from "@/i18n/config";
import {
  type CompoundFrequency,
  type CompoundInterestInput,
  type CompoundInterestResult,
  calculateCompoundInterest,
} from "@/lib/converters/finance/compound-interest";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { CompoundInterestFormSchema } from "@/lib/schemas/finance";
import { createCalculatorStore, useUrlHydration } from "@/stores/calculator-store";

const FREQUENCIES = ["annually", "quarterly", "monthly"] as const;
const TIMINGS = ["end", "beginning"] as const;
type UiFrequency = (typeof FREQUENCIES)[number];
type UiTiming = (typeof TIMINGS)[number];

// The URL can carry values the UI has no control for; fall back to the defaults.
function normalise(v: CompoundInterestInput) {
  return {
    ...v,
    compoundFrequency: (FREQUENCIES as readonly string[]).includes(v.compoundFrequency)
      ? (v.compoundFrequency as UiFrequency)
      : ("monthly" as const),
    contributionTiming: (TIMINGS as readonly string[]).includes(v.contributionTiming)
      ? (v.contributionTiming as UiTiming)
      : ("end" as const),
  };
}

const useCompoundInterestStore = createCalculatorStore<
  CompoundInterestInput,
  CompoundInterestResult
>({
  name: "compound-interest-calculator",
  schema: CompoundInterestFormSchema,
  initialValues: {
    principal: 10000,
    interestRate: 4,
    years: 20,
    compoundFrequency: "monthly" as CompoundFrequency,
    monthlyContribution: 200,
    contributionTiming: "end" as const,
  },
  normalise,
  calculate: calculateCompoundInterest,
});

const FREQUENCY_KEY = { annually: "annual", quarterly: "quarterly", monthly: "monthly" } as const;

export function CompoundInterestCalculator() {
  const t = useTranslations("calculator.finance.compoundInterest");
  const fmt = useFormatNumber();
  const locale = useLocale() as Locale;
  const { currency } = localeFormats[locale];
  const { values, setValue, result, errors, calculationError } = useCompoundInterestStore();
  useUrlHydration(useCompoundInterestStore);
  const fixed = (n: number) => fmt.value(n);
  const money = (n: number) => fmt.money(n);

  const invested = result ? result.totalPrincipal + result.totalContributions : 0;
  const data = (result?.yearlyBreakdown ?? []).map((r) => ({
    year: r.year,
    contributions: r.principal + r.contributions,
    interest: r.interest,
  }));

  return (
    <div className="space-y-4">
      <ResultHero label={t("balance")} value={result ? money(result.finalBalance) : "—"}>
        {result && (
          <BreakdownBar
            parts={[
              { label: t("contributions"), value: invested },
              { label: t("interest"), value: result.totalInterest },
            ]}
            format={money}
          />
        )}
      </ResultHero>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <NumberField
          id="principal"
          label={t("initial")}
          unit={currency}
          min={0}
          value={values.principal}
          onCommit={(n) => setValue("principal", n)}
          error={errors.principal}
          inputClassName="text-left"
        />
        <NumberField
          id="monthlyContribution"
          label={t("monthlyContribution")}
          unit={currency}
          min={0}
          value={values.monthlyContribution}
          onCommit={(n) => setValue("monthlyContribution", n)}
          error={errors.monthlyContribution}
          inputClassName="text-left"
        />
      </div>

      <SliderField
        id="interestRate"
        label={t("rate")}
        unit="%"
        value={values.interestRate}
        min={0}
        max={15}
        step={0.1}
        formatValue={fixed}
        onValueChange={(n) => setValue("interestRate", n)}
      />
      <SliderField
        id="years"
        label={t("years")}
        unit={t("yearsUnit")}
        value={values.years}
        min={1}
        max={50}
        formatValue={fixed}
        onValueChange={(n) => setValue("years", Math.round(n))}
      />

      <SegmentedControl
        aria-label={t("frequency")}
        options={FREQUENCIES.map((f) => ({ value: f, label: t(FREQUENCY_KEY[f]) }))}
        value={values.compoundFrequency}
        onValueChange={(f) => setValue("compoundFrequency", f)}
      />
      <SegmentedControl
        aria-label={t("timing")}
        options={[
          { value: "end", label: t("timingEnd") },
          { value: "beginning", label: t("timingStart") },
        ]}
        value={values.contributionTiming}
        onValueChange={(m) => setValue("contributionTiming", m)}
      />

      {result && (
        <TimeSeriesChart
          title={t("chartTitle")}
          data={data}
          xKey="year"
          stacked
          series={[
            { key: "contributions", label: t("contributions"), color: "series-1" },
            { key: "interest", label: t("interest"), color: "series-2" },
          ]}
          formatValue={money}
          formatTick={fmt.compact}
          formatX={(y) => t("yearLabel", { n: y })}
        />
      )}

      {calculationError && (
        <p role="alert" className="text-sm text-destructive">
          {calculationError}
        </p>
      )}
    </div>
  );
}
