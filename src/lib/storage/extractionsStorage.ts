import type { Ingredient, RecipeExtraction } from "@/types/recipe";

export const RECIPE_EXTRACTIONS_STORAGE_KEY = "recipe_extractions";

const isBrowser = () => typeof window !== "undefined";

const isIngredient = (value: unknown): value is Ingredient => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const ingredient = value as Record<string, unknown>;

  return (
    typeof ingredient.id === "string" &&
    typeof ingredient.name === "string" &&
    typeof ingredient.originalAmountText === "string" &&
    (typeof ingredient.amountValue === "number" || ingredient.amountValue === null) &&
    (typeof ingredient.unit === "string" || ingredient.unit === null) &&
    typeof ingredient.scalable === "boolean" &&
    (typeof ingredient.note === "string" || ingredient.note === null) &&
    typeof ingredient.sortOrder === "number"
  );
};

const isRecipeExtraction = (value: unknown): value is RecipeExtraction => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const extraction = value as Record<string, unknown>;

  return (
    typeof extraction.id === "string" &&
    typeof extraction.title === "string" &&
    typeof extraction.originalServings === "number" &&
    Array.isArray(extraction.ingredients) &&
    extraction.ingredients.every(isIngredient) &&
    typeof extraction.createdAt === "string" &&
    typeof extraction.updatedAt === "string"
  );
};

export const getRecipeExtractions = (): RecipeExtraction[] => {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(RECIPE_EXTRACTIONS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isRecipeExtraction);
  } catch {
    return [];
  }
};

export const saveRecipeExtractions = (extractions: RecipeExtraction[]): void => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(
    RECIPE_EXTRACTIONS_STORAGE_KEY,
    JSON.stringify(extractions),
  );
};
