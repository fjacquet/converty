"use client";

import { useLocale } from "next-intl";
import { useMemo } from "react";
import { type Locale, localeFormats } from "@/i18n/config";
import { type FormatValueOptions, formatMoney, formatValue } from "./number";
import { toReadableUnit } from "./readable-unit";

export function useFormatNumber() {
  const locale = useLocale() as Locale;
  return useMemo(() => {
    const { numberLocale, currency } = localeFormats[locale];
    return {
      value: (v: number, opts?: FormatValueOptions) => formatValue(v, numberLocale, opts),
      money: (v: number) => formatMoney(v, numberLocale, currency),
      readable: (v: number, unit: string, family: readonly string[]) => {
        const r = toReadableUnit(v, unit, family);
        return r && formatValue(r.value, numberLocale, { unit: r.unit });
      },
    };
  }, [locale]);
}
