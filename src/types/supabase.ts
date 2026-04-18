export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DatabaseShoppingListIngredient = {
  name: string;
  amount: number | null;
  unit: string | null;
  note: string | null;
};

export type Database = {
  public: {
    Tables: {
      shopping_lists: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          recipe_name: string;
          original_servings: number | null;
          target_servings: number | null;
          ingredients: Json;
          favorited: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          recipe_name: string;
          original_servings?: number | null;
          target_servings?: number | null;
          ingredients: DatabaseShoppingListIngredient[];
          favorited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          recipe_name?: string;
          original_servings?: number | null;
          target_servings?: number | null;
          ingredients?: DatabaseShoppingListIngredient[];
          favorited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shopping_lists_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
