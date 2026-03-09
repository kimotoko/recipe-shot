import { describe, expect, it } from "vitest";
import { parseAmountValue, parseServings } from "./amountParser";

describe("amountParser", () => {
  it('converts "2人分" to 2', () => {
    expect(parseServings("2人分")).toBe(2);
  });

  it('converts "1/2" to 0.5', () => {
    expect(parseAmountValue("1/2")).toBe(0.5);
  });

  it("returns null for invalid values", () => {
    expect(parseAmountValue("abc")).toBeNull();
    expect(parseServings(0)).toBeNull();
  });
});
