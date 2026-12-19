import { parseLocaleNumber } from "../src/components/converter/slider-field";

/** Reads a displayed input value like the app does; en shows `,` as grouping, so drop it first. */
export function parseShown(text: string, locale: string): number | null {
  return parseLocaleNumber(locale === "en" ? text.replace(/,/g, "") : text);
}
