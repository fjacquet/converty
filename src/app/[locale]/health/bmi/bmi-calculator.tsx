"use client";

import { useTranslations } from "next-intl";
import { ArcGauge, activeZone, type GaugeZone } from "@/components/converter/arc-gauge";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { SliderField } from "@/components/converter/slider-field";
import { BMI_SCALE, BMI_ZONES, type BMIResult, calculateBMI } from "@/lib/converters/health/bmi";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { math } from "@/lib/math";
import { createCalculatorStore, useUrlHydration } from "@/stores/calculator-store";

type System = "metric" | "imperial";

// Imperial ranges are the metric ones (30–200 kg, 100–220 cm) rounded to whole lb / in.
const SYSTEMS = {
  metric: { weightUnit: "kg", heightUnit: "cm", weight: [30, 200], height: [100, 220] },
  imperial: { weightUnit: "lb", heightUnit: "in", weight: [66, 440], height: [39, 87] },
} as const;

const inch = (u: string) => (u === "in" ? "inch" : u);

/** Converts, rounds to a whole unit, and clamps to the target slider range. */
export const convertInRange = (
  v: number,
  from: string,
  to: string,
  [min, max]: readonly number[]
) => Math.min(max, Math.max(min, Math.round(math.unit(v, inch(from)).toNumber(inch(to)))));

interface BmiValues {
  system: System;
  weight: number;
  height: number;
}

// A shared link can carry a system the UI has no control for; fall back to metric.
const normalise = (v: BmiValues): BmiValues =>
  Object.hasOwn(SYSTEMS, v.system) ? v : { ...v, system: "metric" };

const useBmiStore = createCalculatorStore<BmiValues, BMIResult>({
  name: "bmi-calculator",
  initialValues: { system: "metric", weight: 70, height: 175 },
  normalise,
  calculate: ({ system, weight, height }) =>
    calculateBMI({
      weight,
      weightUnit: SYSTEMS[system].weightUnit,
      height,
      heightUnit: SYSTEMS[system].heightUnit,
    }),
});

export function BMICalculator() {
  const t = useTranslations("calculator.health.bmi");
  const tl = useTranslations("calculator.labels");
  const tr = useTranslations("calculator.results");
  const fmt = useFormatNumber();

  const { values, result, setValue, setValues } = useBmiStore();
  useUrlHydration(useBmiStore);
  const { system, weight, height } = values;
  const cfg = SYSTEMS[system];

  function switchSystem(next: System) {
    const to = SYSTEMS[next];
    setValues({
      system: next,
      weight: convertInRange(weight, cfg.weightUnit, to.weightUnit, to.weight),
      height: convertInRange(height, cfg.heightUnit, to.heightUnit, to.height),
    });
  }

  const n = (v: number) => fmt.value(v);
  const lastIdx = BMI_ZONES.length - 1;
  const zones: GaugeZone[] = BMI_ZONES.map((z, i) => ({
    from: z.from,
    to: z.to,
    tone: z.tone,
    label: z.id === "obese-23" ? t("obese23") : tr(z.id),
    range:
      i === 0
        ? t("rangeBelow", { to: n(z.to) })
        : i === lastIdx
          ? t("rangeFrom", { from: n(z.from) })
          : t("rangeBetween", { from: n(z.from), to: n(Math.round((z.to - 0.1) * 10) / 10) }),
  }));
  const toUser = (kg: number) => (system === "metric" ? kg : math.unit(kg, "kg").toNumber("lb"));
  const wUnit = cfg.weightUnit;
  // Same 2-decimal number as the hero and the gauge, so label and display cannot disagree.
  const zone = result ? activeZone(result.bmi, zones) : null;

  return (
    <div className="space-y-4">
      <ResultHero
        label={tr("yourBmi")}
        value={result ? n(result.bmi) : "—"}
        status={zone ? { tone: zone.tone, label: zone.label } : undefined}
      />
      <SegmentedControl
        aria-label={t("system")}
        value={system}
        onValueChange={switchSystem}
        options={[
          { value: "metric", label: t("metric") },
          { value: "imperial", label: t("imperial") },
        ]}
      />
      <SliderField
        id="bmi-weight"
        label={tl("weightSimple")}
        value={weight}
        min={cfg.weight[0]}
        max={cfg.weight[1]}
        unit={wUnit}
        formatValue={n}
        onValueChange={(v) => setValue("weight", v)}
      />
      <SliderField
        id="bmi-height"
        label={tl("heightSimple")}
        value={height}
        min={cfg.height[0]}
        max={cfg.height[1]}
        unit={cfg.heightUnit}
        formatValue={n}
        onValueChange={(v) => setValue("height", v)}
      />
      {result && (
        <>
          <ArcGauge
            min={BMI_SCALE.min}
            max={BMI_SCALE.max}
            value={result.bmi}
            valueLabel={n(result.bmi)}
            zones={zones}
            title={t("gaugeTitle")}
            source={t("source")}
          />
          <div className="rounded-lg border bg-card p-3 text-card-foreground">
            <p className="text-sm text-muted-foreground">{t("healthyTitle")}</p>
            <p className="text-lg font-semibold tabular-nums">
              {n(toUser(result.healthyWeightRange.min))} –{" "}
              {n(toUser(result.healthyWeightRange.max))} {wUnit}
            </p>
            <p className="text-sm text-muted-foreground">{t("healthyFormula")}</p>
            {result.weightToHealthy !== null && (
              <p className="mt-1 text-sm">
                {t(result.bmi < 18.5 ? "toGain" : "toLose", {
                  value: fmt.value(Math.abs(toUser(result.weightToHealthy)), { unit: wUnit }),
                })}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
