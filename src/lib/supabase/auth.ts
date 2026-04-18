import type { User } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuthUserSummary } from "@/types/auth";

const toAuthUserSummary = (user: User | null): AuthUserSummary | null => {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? null,
  };
};

export const getCurrentUser = async (): Promise<AuthUserSummary | null> => {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return toAuthUserSummary(user);
};
