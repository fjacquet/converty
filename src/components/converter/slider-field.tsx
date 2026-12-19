"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/label";

/** Parses user text with `,` decimal mark and space/apostrophe thousands separators. */
export function parseLocaleNumber(text: string): number | null {
  const s = text.replace(/[\s'’\u00A0\u202F]/g, "").replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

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
  const t = useTranslations("common.validation");
  const [text, setText] = useState(() => formatValue(value));
  const [error, setError] = useState<string | null>(null);
  const committed = useRef(value);

  // Follow external value changes without clobbering what the user is typing.
  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setText(formatValue(value));
      setError(null);
    }
  }, [value, formatValue]);

  function commit(n: number) {
    committed.current = n;
    onValueChange(n);
  }

  function onText(raw: string) {
    setText(raw);
    const n = parseLocaleNumber(raw);
    if (n === null || !Number.isFinite(n)) {
      setError(t("invalidNumber"));
    } else if (n < min || n > max) {
      setError(t("outOfRange", { min: formatValue(min), max: formatValue(max) }));
    } else {
      setError(null);
      commit(n);
    }
  }

  const errorId = `${id}-error`;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={`${id}-range`}>{label}</Label>
        <span className="text-sm font-semibold tabular-nums">
          {formatValue(value)}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <input
          id={`${id}-range`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            setText(formatValue(n));
            setError(null);
            commit(n);
          }}
          className="h-11 flex-1"
          style={{ accentColor: "var(--color-primary)" }}
        />
        <input
          id={id}
          inputMode="decimal"
          value={text}
          onChange={(e) => onText(e.target.value)}
          onBlur={() => {
            if (!error) setText(formatValue(value));
          }}
          aria-label={label}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-11 w-24 rounded-md border bg-card px-2 text-right tabular-nums"
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
