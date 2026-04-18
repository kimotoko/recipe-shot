const trimEnvValue = (value: string | undefined): string | null => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

export type SupabaseEnv = {
  url: string;
  anonKey: string;
};

export type SupabaseServiceRoleEnv = {
  url: string;
  serviceRoleKey: string;
};

export const getSupabaseEnv = (): SupabaseEnv | null => {
  const url = trimEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = trimEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey) {
    return null;
  }

  return {
    url,
    anonKey,
  };
};

export const hasSupabaseEnv = (): boolean => getSupabaseEnv() !== null;

export const requireSupabaseEnv = (): SupabaseEnv => {
  const env = getSupabaseEnv();

  if (!env) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL または NEXT_PUBLIC_SUPABASE_ANON_KEY が設定されていません。",
    );
  }

  return env;
};

export const getSupabaseServiceRoleEnv = (): SupabaseServiceRoleEnv | null => {
  const url = trimEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = trimEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!url || !serviceRoleKey) {
    return null;
  }

  return {
    url,
    serviceRoleKey,
  };
};

export const requireSupabaseServiceRoleEnv = (): SupabaseServiceRoleEnv => {
  const env = getSupabaseServiceRoleEnv();

  if (!env) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY が設定されていません。");
  }

  return env;
};
