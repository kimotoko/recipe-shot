import { scaleAmount } from "@/lib/recipe/scale";
import type { RecipeExtraction } from "@/types/recipe";
import type { CreateShoppingListInput, ShoppingListIngredient } from "@/types/shopping-list";

const sortIngredients = (ingredients: RecipeExtraction["ingredients"]) =>
  ingredients.slice().sort((a, b) => a.sortOrder - b.sortOrder);

export const buildShoppingListCreatePayload = ({
  recipe,
  targetServings,
}: {
  recipe: RecipeExtraction;
  targetServings: number;
}): CreateShoppingListInput => ({
  title: recipe.title,
  recipeName: recipe.title,
  originalServings: recipe.originalServings,
  targetServings,
  ingredients: sortIngredients(recipe.ingredients).map<ShoppingListIngredient>(
    (ingredient) => ({
      name: ingredient.name,
      amount: scaleAmount({
        amountValue: ingredient.amountValue,
        originalServings: recipe.originalServings,
        targetServings,
        scalable: ingredient.scalable,
      }),
      unit: ingredient.unit,
      note: ingredient.note,
    }),
  ),
});
