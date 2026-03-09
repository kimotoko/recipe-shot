import type { Ingredient, ShoppingItem } from "@/types/recipe";
import { scaleAmount } from "@/lib/recipe/scale";

const PREFIX_UNITS = new Set(["大さじ", "小さじ"]);

export const isPrefixUnit = (unit: string | null): boolean => {
  if (!unit) {
    return false;
  }
  return PREFIX_UNITS.has(unit.trim());
};

export const formatAmountValue = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return rounded.toFixed(1);
};

type FormatAmountTextParams = {
  amountValue: number | null;
  unit: string | null;
  originalAmountText: string;
  scalable: boolean;
};

/**
 * format の責務:
 * - 画面表示用の分量文字列を整形する
 * - 単位の前置/後置を調整する
 * - 数値フォーマットと fallback 表示を扱う
 */
export const formatAmountText = ({
  amountValue,
  unit,
  originalAmountText,
  scalable,
}: FormatAmountTextParams): string => {
  if (!scalable) {
    return originalAmountText;
  }

  if (amountValue === null) {
    return originalAmountText;
  }

  const normalizedUnit = unit?.trim() ?? null;
  if (!normalizedUnit) {
    return originalAmountText;
  }

  const amountText = formatAmountValue(amountValue);
  if (isPrefixUnit(normalizedUnit)) {
    return `${normalizedUnit}${amountText}`;
  }

  return `${amountText}${normalizedUnit}`;
};

export const createShoppingItemsFromIngredients = (
  ingredients: Ingredient[],
  originalServings: number,
  targetServings: number,
): ShoppingItem[] => {
  return ingredients
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((ingredient, index) => {
      const scaledAmount = scaleAmount({
        amountValue: ingredient.amountValue,
        originalServings,
        targetServings,
        scalable: ingredient.scalable,
      });

      return {
        id: ingredient.id,
        name: ingredient.name,
        amountText: formatAmountText({
          amountValue: scaledAmount,
          unit: ingredient.unit,
          originalAmountText: ingredient.originalAmountText,
          scalable: ingredient.scalable,
        }),
        checked: false,
        sortOrder: index,
      };
    });
};
