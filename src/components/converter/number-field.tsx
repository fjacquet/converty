"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  /** Use `aria-label` instead of a visible label (the caller already shows one). */
  hideLabel?: boolean;
  value: number;
  onCommit: (n: number) => void;
  min?: number;
  max?: number;
  inputMode?: "decimal" | "numeric";
  unit?: string;
  /** Rendered after the input and unit on the same line (steppers, buttons). */
  end?: ReactNode;
  /** External error (e.g. from the store), shown when the field has none of its own. */
  error?: string;
  format?: (n: number) => string;
  /** Wrapper classes. */
  className?: string;
  inputClassName?: string;
}

/**
 * Text input with locale parsing. Commits only valid, in-range numbers; empty, unparsable or
 * out-of-range text shows an inline error under the row.
 */
export function NumberField({
  id,
  label,
  hideLabel,
  value,
  onCommit,
  min,
  max,
  inputMode = "decimal",
  unit,
  end,
  error: externalError,
  format,
  className,
  inputClassName,
}: NumberFieldProps) {
  const t = useTranslations("common.validation");
  const fmt = useFormatNumber();
  const f = format ?? fmt.value;
  const [text, setText] = useState(() => f(value));
  const [error, setError] = useState<string | null>(null);
  const committed = useRef(value);
  const ownRender = useRef(false);

  // Follow parent-driven renders (new value, or the same value after invalid text) without
  // clobbering typing: our own keystrokes set ownRender, so they skip this.
  // Runs every render on purpose: a parent re-render with an unchanged value must still reset.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ownRender.current) {
      ownRender.current = false;
      return;
    }
    if (value !== committed.current || error) {
      committed.current = value;
      setText(f(value));
      setError(null);
    }
  });

  function validate(n: number | null): string | null {
    if (n === null || !Number.isFinite(n)) return t("invalidNumber");
    const low = min !== undefined && n < min;
    const high = max !== undefined && n > max;
    if (!low && !high) return null;
    if (low && min === 0) return t("positiveNumber");
    if (min !== undefined && max !== undefined) {
      return t("outOfRange", { min: f(min), max: f(max) });
    }
    return low ? t("min", { min: f(min as number) }) : t("max", { max: f(max as number) });
  }

  function onText(raw: string) {
    ownRender.current = true;
    setText(raw);
    const n = parseLocaleNumber(raw);
    const err = validate(n);
    setError(err);
    if (!err && n !== null) {
      committed.current = n;
      onCommit(n);
    }
  }

  const shown = error ?? externalError;
  const errorId = `${id}-error`;
  return (
    <div className={cn("space-y-1.5", className)}>
      {!hideLabel && <Label htmlFor={id}>{label}</Label>}
      <div className="flex items-center gap-2">
        <Input
          id={id}
          inputMode={inputMode}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onBlur={() => {
            if (!error) setText(f(value));
          }}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={shown ? "true" : undefined}
          aria-describedby={shown ? errorId : undefined}
          className={cn(
            "h-11 min-w-0 flex-1 text-right tabular-nums",
            shown && "border-destructive",
            inputClassName
          )}
        />
        {unit && (
          <span className="flex h-11 min-w-[60px] shrink-0 items-center justify-center rounded-md border bg-muted px-3 text-sm text-muted-foreground">
            {unit}
          </span>
        )}
        {end}
      </div>
      {shown && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {shown}
        </p>
      )}
    </div>
  );
}
