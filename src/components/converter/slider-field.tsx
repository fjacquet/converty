"use client";

import { NumberField, parseLocaleNumber } from "@/components/converter/number-field";
import { Label } from "@/components/ui/label";

export { parseLocaleNumber };

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue: (n: number) => string;
  onValueChange: (n: number) => void;
}

export function SliderField({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  formatValue,
  onValueChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={`${id}-range`}>{label}</Label>
        <span className="text-sm font-semibold tabular-nums">
          {formatValue(value)}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
      <div className="flex items-start gap-3">
        <input
          id={`${id}-range`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            onValueChange(Number(e.target.value));
          }}
          className="h-11 flex-1"
          style={{ accentColor: "var(--color-primary)" }}
        />
        <NumberField
          id={id}
          label={label}
          hideLabel
          value={value}
          min={min}
          max={max}
          format={formatValue}
          onCommit={onValueChange}
          className="w-24 shrink-0"
        />
      </div>
    </div>
  );
}
