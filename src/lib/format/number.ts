const DASH = "—";
const SCIENTIFIC_FROM = 1e12;

// ICU builds disagree on the CH group separator (Node: ', Chrome: U+202F); pin it so SSR and client match.
function format(value: number, locale: string, opts: Intl.NumberFormatOptions): string {
  const parts = new Intl.NumberFormat(locale, opts).formatToParts(value);
  const swiss = locale.endsWith("-CH");
  return parts.map((p) => (swiss && p.type === "group" ? "'" : p.value)).join("");
}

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
  const text = format(value, locale, {
    ...DISPLAY_ROUNDING,
    ...(scientific && { notation: "scientific" }),
  });

  return opts.unit ? `${text}\u00a0${opts.unit}` : text;
}

export function formatMoney(value: number, locale: string, currency: string): string {
  return format(value, locale, { style: "currency", currency });
}

export function formatCompact(value: number, locale: string): string {
  const opts = { maximumFractionDigits: 1 };
  // Intl has no short compact form for de (1250 stays "1250"): use k / Mio. suffixes to fit the axis.
  if (locale.startsWith("de") && Math.abs(value) >= 1000) {
    const million = Math.abs(value) >= 1e6;
    return `${format(value / (million ? 1e6 : 1e3), locale, opts)}\u00a0${million ? "Mio." : "k"}`;
  }
  return format(value, locale, { notation: "compact", ...opts });
}
