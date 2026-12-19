import { describe, expect, it } from "vitest";
import { calculateOneRepMax } from "@/lib/converters/health/one-rep-max";
import { val } from "./_helpers";

const SRC =
  "https://en.wikipedia.org/wiki/One-repetition_maximum (Epley 1985, Brzycki 1993, Lander 1985, Lombardi 1989, Mayhew 1992, O'Conner 1989, Wathan 1994)";

describe("One-rep max reference cases (100 kg x 5)", () => {
  const r = () => val(calculateOneRepMax({ weight: 100, reps: 5 }));
  it(`Epley 116.7, Brzycki 112.5, O'Conner 112.5 — source: ${SRC}`, () => {
    expect(r().epley).toBeCloseTo(116.67, 1);
    expect(r().brzycki).toBeCloseTo(112.5, 1);
    expect(r().oconner).toBeCloseTo(112.5, 1);
  });
  it(`Lander 113.7, Lombardi 117.5 — source: ${SRC}`, () => {
    expect(r().lander).toBeCloseTo(113.71, 1);
    expect(r().lombardi).toBeCloseTo(117.46, 1);
  });
  it(`Mayhew 119.0, Wathan 116.6 — source: ${SRC}`, () => {
    expect(r().mayhew).toBeCloseTo(119.01, 1);
    expect(r().wathan).toBeCloseTo(116.58, 1);
  });
  it(`%1RM table 85 % ~ 6 reps, 80 % ~ 8 reps, 75 % ~ 10 reps — source: NSCA Essentials of Strength Training & Conditioning (Baechle & Earle)`, () => {
    const p = r().percentages;
    expect(p.find((x) => x.percent === 85)?.reps).toBe("6");
    expect(p.find((x) => x.percent === 80)?.reps).toBe("8");
    expect(p.find((x) => x.percent === 75)?.reps).toBe("10");
  });
  // v8-bug: a single rep IS the 1RM by definition, but the headline average for 100 kg x 1 is ~102.8 kg
  // (Epley 103.3, Mayhew 108.9 ...). Expected 100 +/- 1 %.
  it.fails(`100 kg x 1 rep gives a 1RM of 100 kg — source: definition of 1RM; Brzycki(1)=100`, () => {
    expect(val(calculateOneRepMax({ weight: 100, reps: 1 })).average).toBeCloseTo(100, 0);
  });
});
