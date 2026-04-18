import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CreateShoppingListInput,
  FavoriteShoppingListSummary,
  ShoppingList,
  ShoppingListDetail,
  ShoppingListSummary,
  ToggleFavoriteInput,
} from "@/types/shopping-list";
import type { Database, DatabaseShoppingListIngredient } from "@/types/supabase";

type ShoppingListsTableRow = Database["public"]["Tables"]["shopping_lists"]["Row"];

const toShoppingListIngredients = (
  value: ShoppingListsTableRow["ingredients"],
): DatabaseShoppingListIngredient[] =>
  Array.isArray(value) ? (value as DatabaseShoppingListIngredient[]) : [];

const mapRowToShoppingList = (row: ShoppingListsTableRow): ShoppingList => ({
  id: row.id,
  title: row.title,
  recipeName: row.recipe_name,
  originalServings: row.original_servings,
  targetServings: row.target_servings,
  ingredients: toShoppingListIngredients(row.ingredients),
  favorited: row.favorited,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  userId: row.user_id,
});

const mapRowToSummary = (row: ShoppingListsTableRow): ShoppingListSummary => ({
  id: row.id,
  title: row.title,
  recipeName: row.recipe_name,
  targetServings: row.target_servings,
  ingredientCount: toShoppingListIngredients(row.ingredients).length,
  favorited: row.favorited,
  createdAt: row.created_at,
});

const mapRowToDetail = (row: ShoppingListsTableRow): ShoppingListDetail => ({
  id: row.id,
  title: row.title,
  recipeName: row.recipe_name,
  originalServings: row.original_servings,
  targetServings: row.target_servings,
  ingredients: toShoppingListIngredients(row.ingredients),
  favorited: row.favorited,
  createdAt: row.created_at,
});

export const shoppingListsRepository = {
  async create({
    supabase,
    userId,
    input,
  }: {
    supabase: SupabaseClient<Database>;
    userId: string;
    input: CreateShoppingListInput;
  }): Promise<ShoppingList> {
    const title = input.title?.trim() || input.recipeName;

    const { data, error } = await supabase
      .from("shopping_lists")
      .insert({
        user_id: userId,
        title,
        recipe_name: input.recipeName,
        original_servings: input.originalServings,
        target_servings: input.targetServings,
        ingredients: input.ingredients.map((ingredient) => ({
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          note: ingredient.note ?? null,
        })),
      })
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return mapRowToShoppingList(data as ShoppingListsTableRow);
  },

  async findMine({
    supabase,
  }: {
    supabase: SupabaseClient<Database>;
  }): Promise<ShoppingListSummary[]> {
    const { data, error } = await supabase
      .from("shopping_lists")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data as ShoppingListsTableRow[]).map(mapRowToSummary);
  },

  async findFavorites({
    supabase,
  }: {
    supabase: SupabaseClient<Database>;
  }): Promise<FavoriteShoppingListSummary[]> {
    const { data, error } = await supabase
      .from("shopping_lists")
      .select("*")
      .eq("favorited", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data as ShoppingListsTableRow[]).map(mapRowToSummary);
  },

  async findDetailById({
    supabase,
    id,
  }: {
    supabase: SupabaseClient<Database>;
    id: string;
  }): Promise<ShoppingListDetail | null> {
    const { data, error } = await supabase
      .from("shopping_lists")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return mapRowToDetail(data as ShoppingListsTableRow);
  },

  async toggleFavorite({
    supabase,
    input,
  }: {
    supabase: SupabaseClient<Database>;
    input: ToggleFavoriteInput;
  }): Promise<ShoppingList> {
    const { data, error } = await supabase
      .from("shopping_lists")
      .update({
        favorited: input.favorited,
      })
      .eq("id", input.id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error("not_found");
    }

    return mapRowToShoppingList(data as ShoppingListsTableRow);
  },

  async delete({
    supabase,
    id,
  }: {
    supabase: SupabaseClient<Database>;
    id: string;
  }): Promise<boolean> {
    const { data, error } = await supabase
      .from("shopping_lists")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return Boolean(data);
  },
};
