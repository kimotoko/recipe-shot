import { describe, expect, it } from "vitest";
import { parseVisionRecipeResponse } from "./visionParser";

describe("parseVisionRecipeResponse", () => {
  it("normalizes basic fields safely", () => {
    const result = parseVisionRecipeResponse({
      title: "親子丼",
      originalServings: "2人分",
      ingredients: [
        {
          name: "しょうゆ",
          originalAmountText: "大さじ2",
          amountValue: "2",
          unit: "大さじ",
          scalable: "true",
          note: null,
        },
      ],
    });

    expect(result.title).toBe("親子丼");
    expect(result.originalServings).toBe(2);
    expect(result.ingredients).toHaveLength(1);
    expect(result.ingredients[0]?.amountValue).toBe(2);
  });

  it("forces scalable false for non-scalable amount text", () => {
    const result = parseVisionRecipeResponse({
      title: "テスト",
      originalServings: 2,
      ingredients: [
        {
          name: "塩",
          originalAmountText: "少々",
          amountValue: "1",
          unit: "つまみ",
          scalable: true,
          note: null,
        },
      ],
    });

    expect(result.ingredients[0]?.scalable).toBe(false);
  });

  it("does not crash on invalid data", () => {
    expect(() =>
      parseVisionRecipeResponse({
        title: 123,
        originalServings: "abc",
        ingredients: [null, { name: "", originalAmountText: "1個" }, "x"],
      }),
    ).not.toThrow();

    const result = parseVisionRecipeResponse({
      title: 123,
      originalServings: "abc",
      ingredients: [null, { name: "", originalAmountText: "1個" }, "x"],
    });

    expect(result.title).toBeNull();
    expect(result.originalServings).toBeNull();
    expect(result.ingredients).toHaveLength(0);
  });

  it("handles null ingredients array safely", () => {
    const result = parseVisionRecipeResponse({
      title: "テスト",
      originalServings: 2,
      ingredients: null,
    });

    expect(result.ingredients).toEqual([]);
  });
});
