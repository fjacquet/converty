"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ArcGauge, activeZone, type GaugeZone } from "@/components/converter/arc-gauge";
import { ResultHero } from "@/components/converter/result-hero";
import { SegmentedControl } from "@/components/converter/segmented-control";
import { SliderField } from "@/components/converter/slider-field";
import { calculateBMI } from "@/lib/converters/health/bmi";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { math } from "@/lib/math";

type System = "metric" | "imperial";

// Imperial ranges are the metric ones (30–200 kg, 100–220 cm) rounded to whole lb / in.
const SYSTEMS = {
  metric: { weightUnit: "kg", heightUnit: "cm", weight: [30, 200], height: [100, 220] },
  imperial: { weightUnit: "lb", heightUnit: "in", weight: [66, 440], height: [39, 87] },
} as const;

const convert = (v: number, from: string, to: string) =>
  Math.round(math.unit(v, from === "in" ? "inch" : from).toNumber(to === "in" ? "inch" : to));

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
    setWeight(convert(weight, cfg.weightUnit, to.weightUnit));
    setHeight(convert(height, cfg.heightUnit, to.heightUnit));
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
  const zones: GaugeZone[] = [
    {
      from: 15,
      to: 18.5,
      tone: "warning",
      label: tr("underweight"),
      range: t("rangeBelow", { to: n(18.5) }),
    },
    {
      from: 18.5,
      to: 25,
      tone: "good",
      label: tr("normal"),
      range: t("rangeBetween", { from: n(18.5), to: n(24.9) }),
    },
    {
      from: 25,
      to: 30,
      tone: "warning",
      label: tr("overweight"),
      range: t("rangeBetween", { from: n(25), to: n(29.9) }),
    },
    {
      from: 30,
      to: 35,
      tone: "serious",
      label: tr("obese-1"),
      range: t("rangeBetween", { from: n(30), to: n(34.9) }),
    },
    {
      from: 35,
      to: 40,
      tone: "critical",
      label: t("obese23"),
      range: t("rangeFrom", { from: n(35) }),
    },
  ];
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
        min={15}
        max={40}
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
