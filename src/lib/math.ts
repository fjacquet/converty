import { all, create, type MathJsInstance } from "mathjs";

export const math: MathJsInstance = create(all, { number: "number" });
export const bigmath: MathJsInstance = create(all, { number: "BigNumber", precision: 64 });

// US nutrition-labelling volumes, 21 CFR 101.9(b)(5)(viii) (https://www.ecfr.gov/current/title-21/section-101.9)
math.createUnit("cupLabel", "240 ml");
math.createUnit("tbspLabel", "15 ml");
math.createUnit("tspLabel", "5 ml");
