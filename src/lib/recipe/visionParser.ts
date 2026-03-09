import type { Ingredient, RecipeExtraction } from "@/types/recipe";
import { parseAmountValue, parseServings } from "@/lib/recipe/amountParser";
import { generateId } from "@/lib/utils/id";

export type VisionIngredient = {
  name: string;
  originalAmountText: string;
  amountValue: number | null;
  unit: string | null;
  scalable: boolean;
  note: string | null;
};

export type VisionRecipeResponse = {
  title: string | null;
  originalServings: number | null;
  ingredients: VisionIngredient[];
};

const NON_SCALABLE_TEXTS = ["少々", "適量", "お好みで", "適宜"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toTrimmedStringOrNull = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

const toScalable = (value: unknown, originalAmountText: string): boolean => {
  const mustNotScale = NON_SCALABLE_TEXTS.some((text) =>
    originalAmountText.includes(text),
  );
  if (mustNotScale) {
    return false;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") {
      return true;
    }
    if (normalized === "false" || normalized === "0") {
      return false;
    }
  }

  return true;
};

const normalizeIngredient = (value: unknown): VisionIngredient | null => {
  if (!isRecord(value)) {
    return null;
  }

  const name = toTrimmedStringOrNull(value.name);
  const originalAmountText = toTrimmedStringOrNull(value.originalAmountText);
  if (!name || !originalAmountText) {
    return null;
  }

  return {
    name,
    originalAmountText,
    amountValue: parseAmountValue(value.amountValue),
    unit: toTrimmedStringOrNull(value.unit),
    scalable: toScalable(value.scalable, originalAmountText),
    note: toTrimmedStringOrNull(value.note),
  };
};

/**
 * parser の責務:
 * - Vision API の生レスポンス(unknown)を安全な構造へ正規化する
 * - ingredients の型崩れ/不正値を除外・補正する
 * - amountValue / originalServings を数値化する
 * - scalable を補正する
 *
 * parser がやらないこと:
 * - 表示用の日本語整形
 * - 単位の前置/後置調整
 */
export const parseVisionRecipeResponse = (value: unknown): VisionRecipeResponse => {
  if (!isRecord(value)) {
    return {
      title: null,
      originalServings: null,
      ingredients: [],
    };
  }

  const ingredients = Array.isArray(value.ingredients)
    ? value.ingredients
        .map((item) => normalizeIngredient(item))
        .filter((item): item is VisionIngredient => item !== null)
    : [];

  return {
    title: toTrimmedStringOrNull(value.title),
    originalServings: parseServings(value.originalServings),
    ingredients,
  };
};

export const toRecipeExtractionFromVision = (
  response: VisionRecipeResponse,
): RecipeExtraction => {
  const now = new Date().toISOString();

  const ingredients: Ingredient[] = response.ingredients.map((item, index) => ({
    id: generateId(),
    name: item.name,
    originalAmountText: item.originalAmountText,
    amountValue: item.amountValue,
    unit: item.unit,
    scalable: item.scalable,
    note: item.note,
    sortOrder: index,
  }));

  return {
    id: generateId(),
    title: response.title ?? "無題のレシピ",
    originalServings: response.originalServings ?? 1,
    ingredients,
    createdAt: now,
    updatedAt: now,
  };
};
