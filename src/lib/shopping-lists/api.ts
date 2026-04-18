import { createSupabaseServerClient } from "@/lib/supabase/server";
import { shoppingListsRepository } from "@/lib/shopping-lists/repository";

export const getAuthenticatedSupabase = async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    supabase,
    user,
  };
};

export { shoppingListsRepository };
