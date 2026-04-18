import { createClient } from "@supabase/supabase-js";
import { requireSupabaseServiceRoleEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/supabase";

export const createSupabaseAdminClient = () => {
  const { url, serviceRoleKey } = requireSupabaseServiceRoleEnv();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
