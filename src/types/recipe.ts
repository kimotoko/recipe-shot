export type Ingredient = {
  id: string;
  name: string;
  originalAmountText: string;
  amountValue: number | null;
  unit: string | null;
  scalable: boolean;
  note: string | null;
  sortOrder: number;
};

export type RecipeExtraction = {
  id: string;
  title: string;
  originalServings: number;
  ingredients: Ingredient[];
  createdAt: string;
  updatedAt: string;
};

export type ShoppingItem = {
  id: string;
  name: string;
  amountText: string;
  checked: boolean;
  sortOrder: number;
};
