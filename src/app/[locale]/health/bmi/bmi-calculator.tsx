"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ArcGauge, activeZone, type GaugeZone } from "@/components/converter/arc-gauge";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { SliderField } from "@/components/converter/slider-field";
import { BMI_SCALE, BMI_ZONES, calculateBMI } from "@/lib/converters/health/bmi";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { math } from "@/lib/math";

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

export function BMICalculator() {
  const t = useTranslations("converter.bmi");
  const tl = useTranslations("calculator.labels");
  const tr = useTranslations("calculator.results");
  const fmt = useFormatNumber();

  const [system, setSystem] = useState<System>("metric");
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const cfg = SYSTEMS[system];

  function switchSystem(next: System) {
    const to = SYSTEMS[next];
    setWeight(convertInRange(weight, cfg.weightUnit, to.weightUnit, to.weight));
    setHeight(convertInRange(height, cfg.heightUnit, to.heightUnit, to.height));
    setSystem(next);
  }

  const calc = calculateBMI({
    weight,
    weightUnit: cfg.weightUnit,
    height,
    heightUnit: cfg.heightUnit,
  });
  if (!calc.ok) return null;
  const { bmi, healthyWeightRange: range, weightToHealthy } = calc.value;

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
  // Same unrounded number as the hero and the gauge, so label and display cannot disagree.
  const zone = activeZone(bmi, zones);
  const shown = n(bmi);
  const toUser = (kg: number) => (system === "metric" ? kg : math.unit(kg, "kg").toNumber("lb"));
  const wUnit = cfg.weightUnit;

  return (
    <div className="space-y-4">
      <ResultHero
        label={tr("yourBmi")}
        value={shown}
        status={{ tone: zone.tone, label: zone.label }}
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
        onValueChange={setWeight}
      />
      <SliderField
        id="bmi-height"
        label={tl("heightSimple")}
        value={height}
        min={cfg.height[0]}
        max={cfg.height[1]}
        unit={cfg.heightUnit}
        formatValue={n}
        onValueChange={setHeight}
      />
      <ArcGauge
        min={BMI_SCALE.min}
        max={BMI_SCALE.max}
        value={bmi}
        valueLabel={shown}
        zones={zones}
        title={t("gaugeTitle")}
        source={t("source")}
      />
      <div className="rounded-lg border bg-card p-3 text-card-foreground">
        <p className="text-sm text-muted-foreground">{t("healthyTitle")}</p>
        <p className="text-lg font-semibold tabular-nums">
          {n(toUser(range.min))} – {n(toUser(range.max))} {wUnit}
        </p>
        <p className="text-sm text-muted-foreground">{t("healthyFormula")}</p>
        {weightToHealthy !== null && (
          <p className="mt-1 text-sm">
            {t(bmi < 18.5 ? "toGain" : "toLose", {
              value: fmt.value(Math.abs(toUser(weightToHealthy)), { unit: wUnit }),
            })}
          </p>
        )}
      </div>
    </div>
  );
}
