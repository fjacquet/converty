"use client";

import { useLocale } from "next-intl";
import { useMemo } from "react";
import { type Locale, localeFormats } from "@/i18n/config";
import { type FormatValueOptions, formatCompact, formatMoney, formatValue } from "./number";

export function useFormatNumber() {
  const locale = useLocale() as Locale;
  return useMemo(() => {
    const { numberLocale, currency } = localeFormats[locale];
    return {
      value: (v: number, opts?: FormatValueOptions) => formatValue(v, numberLocale, opts),
      compact: (v: number) => formatCompact(v, numberLocale),
      money: (v: number) => formatMoney(v, numberLocale, currency),
      readable: (r: { value: number; unit: string } | null) =>
        r && formatValue(r.value, numberLocale, { unit: r.unit }),
    };
  }, [locale]);
}
