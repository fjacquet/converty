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
});
