"use client";

import { useLocale, useTranslations } from "next-intl";
import { InputField } from "@/components/converter/input-field";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { SliderField } from "@/components/converter/slider-field";
import { TimeSeriesChart } from "@/components/converter/time-series-chart";
import { Card, CardContent } from "@/components/ui/card";
import { type Locale, localeFormats } from "@/i18n/config";
import {
  type CompoundFrequency,
  type CompoundInterestInput,
  type CompoundInterestResult,
  calculateCompoundInterest,
} from "@/lib/converters/finance/compound-interest";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { CompoundInterestFormSchema } from "@/lib/schemas/finance";
import { createCalculatorStore } from "@/stores/calculator-store";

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
  calculate: calculateCompoundInterest,
});

const FREQUENCIES = ["annually", "quarterly", "monthly"] as const;
const FREQUENCY_KEY = { annually: "annual", quarterly: "quarterly", monthly: "monthly" } as const;

export function CompoundInterestCalculator() {
  const t = useTranslations("converter.compound-interest");
  const fmt = useFormatNumber();
  const locale = useLocale() as Locale;
  const { currency } = localeFormats[locale];
  const { values, setValue, result, errors, calculationError } = useCompoundInterestStore();

  const fixed = (n: number) => fmt.value(n);
  const money = (n: number) => fmt.money(n);

  const invested = result ? result.totalPrincipal + result.totalContributions : 0;
  const share = result && result.finalBalance > 0 ? (invested / result.finalBalance) * 100 : 0;
  const data = (result?.yearlyBreakdown ?? []).map((r) => ({
    year: r.year,
    contributions: r.principal + r.contributions,
    interest: r.interest,
  }));

  return (
    <Card>
      <CardContent className="space-y-4 p-3 md:p-4">
        {result && (
          <ResultHero label={t("balance")} value={money(result.finalBalance)}>
            <div
              aria-hidden="true"
              className="flex h-3 overflow-hidden rounded-full bg-series-2"
              style={{ clipPath: "inset(0 round 9999px)" }}
            >
              <div className="bg-series-1" style={{ width: `${share}%` }} />
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-block size-3 rounded-sm bg-series-1" />
                {t("contributions")} {money(invested)}
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-block size-3 rounded-sm bg-series-2" />
                {t("interest")} {money(result.totalInterest)}
              </li>
            </ul>
          </ResultHero>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <InputField
            id="principal"
            label={t("initial")}
            unit={currency}
            value={values.principal}
            onChange={(v) => setValue("principal", Number.parseFloat(v) || 0)}
            min={0}
            error={errors.principal}
          />
          <InputField
            id="monthlyContribution"
            label={t("monthlyContribution")}
            unit={currency}
            value={values.monthlyContribution}
            onChange={(v) => setValue("monthlyContribution", Number.parseFloat(v) || 0)}
            min={0}
            error={errors.monthlyContribution}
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
          value={values.compoundFrequency as (typeof FREQUENCIES)[number]}
          onValueChange={(f) => setValue("compoundFrequency", f)}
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
            formatX={(y) => t("yearLabel", { n: y })}
          />
        )}

        {calculationError && (
          <p role="alert" className="text-sm text-destructive">
            {calculationError}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
