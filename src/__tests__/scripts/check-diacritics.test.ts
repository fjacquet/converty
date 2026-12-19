import { describe, expect, it } from "vitest";
import { findIssues } from "../../../scripts/check-diacritics";

describe("check-diacritics", () => {
  it("flags missing accents in French", async () => {
    const words = (await findIssues({ a: "Resultat detaille" }, "fr")).map((i) => i.suggestion);
    expect(words).toHaveLength(2);
    expect(words[0]).toContain("Résultat");
    expect(words[1]).toContain("détaillé");
  });
  it("accepts correct French", async () => {
    expect(await findIssues({ a: "Résultat" }, "fr")).toEqual([]);
  });
  it("flags ß in de, even non-strict", async () => {
    expect(await findIssues({ a: "Straße" }, "de")).toHaveLength(1);
  });
  it("strict de flags ae/oe/ue stand-ins", async () => {
    const r = await findIssues({ a: "Groesse" }, "de", true);
    expect(r[0]?.suggestion).toContain("Grösse");
    expect(await findIssues({ a: "Groesse" }, "de")).toEqual([]);
  });
  it("strict it flags Unita", async () => {
    const r = await findIssues({ a: "Unita" }, "it", true);
    expect(r[0]?.suggestion).toContain("Unità");
    expect(await findIssues({ a: "Unità" }, "it", true)).toEqual([]);
    expect(await findIssues({ a: "Eta" }, "it", true)).toHaveLength(1);
    expect(await findIssues({ a: "Abilita gratuita Meta" }, "it", true)).toEqual([]);
  });
});
