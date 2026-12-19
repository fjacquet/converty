import { describe, expect, it } from "vitest";
import { calculateMatrix } from "@/lib/converters/math/matrix";
import { val } from "../_helpers";

describe("matrix-calculator reference", () => {
  it("det [[1,2],[3,4]] = -2 — source: https://www.mathsisfun.com/algebra/matrix-determinant.html", () => {
    expect(
      val(
        calculateMatrix({
          mode: "determinant",
          matrixA: [
            [1, 2],
            [3, 4],
          ],
        })
      ).result
    ).toBeCloseTo(-2, 9);
  });
  it("det 3x3 [[6,1,1],[4,-2,5],[2,8,7]] = -306 — source: https://en.wikipedia.org/wiki/Determinant (Laplace example)", () => {
    expect(
      val(
        calculateMatrix({
          mode: "determinant",
          matrixA: [
            [6, 1, 1],
            [4, -2, 5],
            [2, 8, 7],
          ],
        })
      ).result
    ).toBeCloseTo(-306, 6);
  });
  it("[[1,2],[3,4]]×[[5,6],[7,8]] = [[19,22],[43,50]] — source: https://en.wikipedia.org/wiki/Matrix_multiplication", () => {
    expect(
      val(
        calculateMatrix({
          mode: "multiply",
          matrixA: [
            [1, 2],
            [3, 4],
          ],
          matrixB: [
            [5, 6],
            [7, 8],
          ],
        })
      ).result
    ).toEqual([
      [19, 22],
      [43, 50],
    ]);
  });
  it("inverse [[4,7],[2,6]] = [[0.6,-0.7],[-0.2,0.4]] — source: https://www.mathsisfun.com/algebra/matrix-inverse.html", () => {
    const r = val(
      calculateMatrix({
        mode: "inverse",
        matrixA: [
          [4, 7],
          [2, 6],
        ],
      })
    ).result as number[][];
    expect(r[0][0]).toBeCloseTo(0.6, 9);
    expect(r[0][1]).toBeCloseTo(-0.7, 9);
    expect(r[1][0]).toBeCloseTo(-0.2, 9);
    expect(r[1][1]).toBeCloseTo(0.4, 9);
  });
  it("transpose of 2x3 → 3x2 — source: https://en.wikipedia.org/wiki/Transpose", () => {
    expect(
      val(
        calculateMatrix({
          mode: "transpose",
          matrixA: [
            [1, 2, 3],
            [4, 5, 6],
          ],
        })
      ).result
    ).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });
  it("singular matrix [[1,2],[2,4]] has no inverse — source: https://en.wikipedia.org/wiki/Invertible_matrix", () => {
    expect(
      calculateMatrix({
        mode: "inverse",
        matrixA: [
          [1, 2],
          [2, 4],
        ],
      }).ok
    ).toBe(false);
  });
});
