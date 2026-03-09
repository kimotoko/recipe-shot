import type { Ingredient, RecipeExtraction } from "@/types/recipe";
import { generateId } from "@/lib/utils/id";

const createIngredient = (
  name: string,
  originalAmountText: string,
  amountValue: number | null,
  unit: string | null,
  scalable: boolean,
  sortOrder: number,
): Ingredient => {
  return {
    id: generateId(),
    name,
    originalAmountText,
    amountValue,
    unit,
    scalable,
    note: null,
    sortOrder,
  };
};

export const createDummyRecipeExtraction = (): RecipeExtraction => {
  const now = new Date().toISOString();

  return {
    id: generateId(),
    title: "親子丼",
    originalServings: 2,
    ingredients: [
      createIngredient("鶏もも肉", "300g", 300, "g", true, 0),
      createIngredient("玉ねぎ", "1個", 1, "個", true, 1),
      createIngredient("卵", "2個", 2, "個", true, 2),
      createIngredient("しょうゆ", "大さじ2", 2, "大さじ", true, 3),
      createIngredient("みりん", "大さじ2", 2, "大さじ", true, 4),
      createIngredient("砂糖", "小さじ1", 1, "小さじ", true, 5),
      createIngredient("塩", "少々", null, null, false, 6),
    ],
    createdAt: now,
    updatedAt: now,
  };
};
