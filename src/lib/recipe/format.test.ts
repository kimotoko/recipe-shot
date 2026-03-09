import { describe, expect, it } from "vitest";
import { formatAmountText } from "./format";

describe("formatAmountText", () => {
  it("formats prefix units as unit-first", () => {
    expect(
      formatAmountText({
        amountValue: 2,
        unit: "大さじ",
        originalAmountText: "大さじ2",
        scalable: true,
      }),
    ).toBe("大さじ2");

    expect(
      formatAmountText({
        amountValue: 1,
        unit: "小さじ",
        originalAmountText: "小さじ1",
        scalable: true,
      }),
    ).toBe("小さじ1");
  });

  it("formats postfix units as value-first", () => {
    expect(
      formatAmountText({
        amountValue: 300,
        unit: "g",
        originalAmountText: "300g",
        scalable: true,
      }),
    ).toBe("300g");

    expect(
      formatAmountText({
        amountValue: 200,
        unit: "ml",
        originalAmountText: "200ml",
        scalable: true,
      }),
    ).toBe("200ml");

    expect(
      formatAmountText({
        amountValue: 2,
        unit: "個",
        originalAmountText: "2個",
        scalable: true,
      }),
    ).toBe("2個");
  });

  it("prefers originalAmountText when scalable is false", () => {
    expect(
      formatAmountText({
        amountValue: 3,
        unit: "大さじ",
        originalAmountText: "少々",
        scalable: false,
      }),
    ).toBe("少々");
  });
});
