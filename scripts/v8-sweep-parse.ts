import { parseLocaleNumber } from "../src/components/converter/slider-field";

/** Reads a displayed input value like the app does; en shows `,` as grouping, so drop it first. */
export function parseShown(text: string, locale: string): number | null {
  return parseLocaleNumber(locale === "en" ? text.replace(/,/g, "") : text);
}

const HYDRATION = /errors\/(418|423|425)\b|error #(418|423|425)\b/;

/** Splits console errors into hydration (#418/#423/#425), distinct next-intl MISSING_MESSAGE keys, and the rest. */
export function classifyErrors(errors: string[]) {
  const missing = new Set<string>();
  let hydration = 0;
  let other = 0;
  for (const e of errors) {
    if (HYDRATION.test(e)) hydration++;
    else if (e.includes("MISSING_MESSAGE"))
      missing.add(/Could not resolve `([^`]+)`/.exec(e)?.[1] ?? e);
    else other++;
  }
  return { hydration, other, missingKeys: missing.size };
}
