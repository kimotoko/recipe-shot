import { describe, expect, it } from "vitest";
import { scaleAmount } from "./scale";

describe("scaleAmount", () => {
  it("scales amount by servings", () => {
    const result = scaleAmount({
      amountValue: 200,
      originalServings: 2,
      targetServings: 3,
      scalable: true,
    });

    expect(result).toBe(300);
  });

  it("returns original amount when scalable is false", () => {
    const result = scaleAmount({
      amountValue: 2,
      originalServings: 2,
      targetServings: 4,
      scalable: false,
    });

    expect(result).toBe(2);
  });

  it("returns null when amountValue is null", () => {
    const result = scaleAmount({
      amountValue: null,
      originalServings: 2,
      targetServings: 4,
      scalable: true,
    });

    expect(result).toBeNull();
  });
});
