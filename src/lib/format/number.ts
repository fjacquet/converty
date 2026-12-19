const DASH = "—";
const SCIENTIFIC_FROM = 1e12;

const DISPLAY_ROUNDING = {
  maximumSignificantDigits: 4,
  maximumFractionDigits: 2,
  roundingPriority: "morePrecision",
} as const;

export interface FormatValueOptions {
  unit?: string;
  notation?: "standard" | "scientific";
}

export function formatValue(value: number, locale: string, opts: FormatValueOptions = {}): string {
  if (!Number.isFinite(value) || Object.is(value, -0)) return DASH;

  const scientific = opts.notation === "scientific" || Math.abs(value) >= SCIENTIFIC_FROM;
  const text = new Intl.NumberFormat(locale, {
    ...DISPLAY_ROUNDING,
    ...(scientific && { notation: "scientific" }),
  }).format(value);

  return opts.unit ? `${text}\u00a0${opts.unit}` : text;
}

export function formatMoney(value: number, locale: string, currency: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
}

export function formatCompact(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 0 }).format(
    value
  );
}
