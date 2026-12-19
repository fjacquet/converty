"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useFormatNumber } from "@/lib/format/use-format-number";
import { cn } from "@/lib/utils";

/** Parses user text with `,` decimal mark and space/apostrophe thousands separators. */
export function parseLocaleNumber(text: string): number | null {
  const s = text.replace(/[\s'’\u00A0\u202F]/g, "").replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onCommit: (n: number) => void;
  min?: number;
  max?: number;
  inputMode?: "decimal" | "numeric";
  unit?: string;
  /** External error (e.g. from the store), shown when the field has none of its own. */
  error?: string;
  format?: (n: number) => string;
  className?: string;
}

/**
 * Text input with locale parsing. Commits only valid, in-range numbers; empty, unparsable or
 * out-of-range text shows an inline error. Renders with `display: contents`: put it in a
 * `flex flex-wrap` row, the error takes its own line below.
 */
export function NumberField({
  id,
  label,
  value,
  onCommit,
  min,
  max,
  inputMode = "decimal",
  unit,
  error: externalError,
  format,
  className,
}: NumberFieldProps) {
  const t = useTranslations("common.validation");
  const fmt = useFormatNumber();
  const f = format ?? fmt.value;
  const [text, setText] = useState(() => f(value));
  const [error, setError] = useState<string | null>(null);
  const committed = useRef(value);

  // Follow external value changes without clobbering what the user is typing.
  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setText(f(value));
      setError(null);
    }
  }, [value, f]);

  function onText(raw: string) {
    setText(raw);
    const n = parseLocaleNumber(raw);
    if (n === null || !Number.isFinite(n)) {
      setError(t("invalidNumber"));
    } else if ((min !== undefined && n < min) || (max !== undefined && n > max)) {
      setError(
        max === undefined && (min ?? 0) >= 0
          ? t("positiveNumber")
          : t("outOfRange", { min: f(min ?? -Infinity), max: f(max ?? Infinity) })
      );
    } else {
      setError(null);
      committed.current = n;
      onCommit(n);
    }
  }

  const shown = error ?? externalError;
  const errorId = `${id}-error`;
  return (
    <div className="contents">
      <input
        id={id}
        inputMode={inputMode}
        value={text}
        onChange={(e) => onText(e.target.value)}
        onBlur={() => {
          if (!error) setText(f(value));
        }}
        aria-label={label}
        aria-invalid={shown ? "true" : undefined}
        aria-describedby={shown ? errorId : undefined}
        className={cn(
          "h-11 min-w-0 rounded-md border bg-card px-2 text-right tabular-nums",
          shown && "border-destructive",
          className
        )}
      />
      {unit && (
        <span className="flex h-11 min-w-[60px] items-center justify-center rounded-md border bg-muted px-3 text-sm text-muted-foreground">
          {unit}
        </span>
      )}
      {shown && (
        <p id={errorId} role="alert" className="w-full basis-full text-sm text-destructive">
          {shown}
        </p>
      )}
    </div>
  );
}
