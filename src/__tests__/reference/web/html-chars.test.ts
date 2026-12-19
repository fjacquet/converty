import { describe, expect, it } from "vitest";
import { HTML_CHAR_ENTITIES, searchChars } from "@/lib/converters/web/html-chars";

const byName = (n: string) => HTML_CHAR_ENTITIES.find((e) => e.name === n)!;
const WHATWG =
  "WHATWG named character references (html.spec.whatwg.org/entities.json; python3 html.entities.html5)";

describe("html-chars reference cases", () => {
  it(`core entities map to their code points: amp 38, lt 60, copy 169, euro 8364, rarr 8594, alpha 945, hellip 8230 — source: ${WHATWG}`, () => {
    const expected: Record<string, number> = {
      amp: 38,
      lt: 60,
      gt: 62,
      quot: 34,
      copy: 169,
      reg: 174,
      euro: 8364,
      pound: 163,
      yen: 165,
      rarr: 8594,
      larr: 8592,
      alpha: 945,
      beta: 946,
      hellip: 8230,
      mdash: 8212,
      ndash: 8211,
      trade: 8482,
      deg: 176,
      plusmn: 177,
      infin: 8734,
    };
    for (const [name, cp] of Object.entries(expected)) {
      const e = byName(name);
      expect(e, name).toBeDefined();
      expect(e.decimal, name).toBe(cp);
      expect(e.char.codePointAt(0), name).toBe(cp);
      expect(e.entity, name).toBe(`&${name};`);
      expect(parseInt(e.hex, 16), name).toBe(cp);
    }
  });

  it(`every row is internally consistent (char == decimal == hex, named entity string) — source: ${WHATWG}, validated for all 72 rows with python3 html.entities.html5`, () => {
    const bad = HTML_CHAR_ENTITIES.filter(
      (e) =>
        [...e.char].length !== 1 ||
        e.char.codePointAt(0) !== e.decimal ||
        parseInt(e.hex, 16) !== e.decimal
    ).map((e) => e.name);
    // nbsp is the known inconsistent row (see next test)
    expect(bad.filter((n) => n !== "nbsp")).toEqual([]);
  });

  // v8-bug: the 'nbsp' row stores an ordinary space (U+0020) as `char` while decimal=160: copying the
  // character gives a normal space. Expected U+00A0.
  it.fails("nbsp row displays U+00A0 — source: WHATWG entity &nbsp; = U+00A0", () => {
    expect(byName("nbsp").char).toBe("\u00a0");
  });

  it("search by name finds the euro sign — source: WHATWG &euro;", () => {
    expect(searchChars("euro").some((e) => e.decimal === 8364)).toBe(true);
  });
});
