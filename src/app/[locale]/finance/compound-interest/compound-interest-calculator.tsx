"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { InputField } from "@/components/converter/input-field";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { parseLocaleNumber, SliderField } from "@/components/converter/slider-field";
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
import { createCalculatorStore, useUrlHydration } from "@/stores/calculator-store";

const FREQUENCIES = ["annually", "quarterly", "monthly"] as const;
const TIMINGS = ["end", "beginning"] as const;
type UiFrequency = (typeof FREQUENCIES)[number];
type UiTiming = (typeof TIMINGS)[number];

// The URL can carry values the UI has no control for; fall back to the defaults.
export function normalise(v: CompoundInterestInput) {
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
  calculate: calculateCompoundInterest,
});

// Normalise before validation: URL values read at creation and every later write, so the
// stored state is always valid and the unchanged z.enum never rejects a hidden value.
{
  const { setValue, setValues } = useCompoundInterestStore.getState();
  useCompoundInterestStore.setState((s) => ({ values: normalise(s.values) }));
  useCompoundInterestStore.setState({
    setValue: (key, value) => {
      const next = normalise({ ...useCompoundInterestStore.getState().values, [key]: value });
      setValue(key, next[key]);
    },
    setValues: (v) => setValues(normalise(v)),
  });
}

const FREQUENCY_KEY = { annually: "annual", quarterly: "quarterly", monthly: "monthly" } as const;

/** Money field: locale-aware text parsing; empty or unparsable input shows an error and is not stored. */
function MoneyField(props: {
  id: string;
  label: string;
  unit: string;
  value: number;
  storeError?: string;
  onValue: (n: number) => void;
}) {
  const { id, label, unit, value, storeError, onValue } = props;
  const tv = useTranslations("common.validation");
  const [text, setText] = useState(String(value));
  const [error, setError] = useState<string>();

  function onText(raw: string) {
    setText(raw);
    const n = parseLocaleNumber(raw);
    if (n === null || !Number.isFinite(n)) setError(tv("invalidNumber"));
    else if (n < 0) setError(tv("positiveNumber"));
    else {
      setError(undefined);
      onValue(n);
    }
  }

  return (
    <InputField
      id={id}
      label={label}
      unit={unit}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={onText}
      error={error ?? storeError}
    />
  );
}

export function CompoundInterestCalculator() {
  const t = useTranslations("converter.compound-interest");
  const fmt = useFormatNumber();
  const locale = useLocale() as Locale;
  const { currency } = localeFormats[locale];
  const {
    values: raw,
    setValue,
    result: stored,
    errors,
    calculationError,
  } = useCompoundInterestStore();
  useUrlHydration(useCompoundInterestStore);

  const values = normalise(raw);
  // The store only computes after a write; derive the first-render result from the same values.
  const fresh =
    stored || calculationError || !CompoundInterestFormSchema.safeParse(values).success
      ? null
      : calculateCompoundInterest(values);
  const result = stored ?? (fresh?.ok ? fresh.value : null);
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
          <MoneyField
            id="principal"
            label={t("initial")}
            unit={currency}
            value={values.principal}
            onValue={(n) => setValue("principal", n)}
            storeError={errors.principal}
          />
          <MoneyField
            id="monthlyContribution"
            label={t("monthlyContribution")}
            unit={currency}
            value={values.monthlyContribution}
            onValue={(n) => setValue("monthlyContribution", n)}
            storeError={errors.monthlyContribution}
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
      </CardContent>
    </Card>
  );
}
