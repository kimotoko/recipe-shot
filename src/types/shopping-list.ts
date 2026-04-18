export type ShoppingListIngredient = {
  name: string;
  amount: number | null;
  unit: string | null;
  note?: string | null;
};

export type ShoppingList = {
  id: string;
  title: string;
  recipeName: string;
  originalServings: number | null;
  targetServings: number | null;
  ingredients: ShoppingListIngredient[];
  favorited: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
};

export type ShoppingListSummary = {
  id: string;
  title: string;
  recipeName: string;
  targetServings: number | null;
  ingredientCount: number;
  favorited: boolean;
  createdAt: string;
};

export type FavoriteShoppingListSummary = ShoppingListSummary;

export type ShoppingListDetail = {
  id: string;
  title: string;
  recipeName: string;
  originalServings: number | null;
  targetServings: number | null;
  ingredients: ShoppingListIngredient[];
  favorited: boolean;
  createdAt: string;
};

export type CreateShoppingListInput = {
  title?: string;
  recipeName: string;
  originalServings: number | null;
  targetServings: number | null;
  ingredients: ShoppingListIngredient[];
};

export type ToggleFavoriteInput = {
  id: string;
  favorited: boolean;
};
