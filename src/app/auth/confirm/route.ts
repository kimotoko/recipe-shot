import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

const resolveNextPath = (value: string | null): string => {
  if (!value || !value.startsWith("/")) {
    return "/";
  }

  return value;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const nextPath = resolveNextPath(url.searchParams.get("next"));

  if (!hasSupabaseEnv() || !tokenHash || !type) {
    return NextResponse.redirect(new URL(`/login?error=confirm_failed`, url.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: type as
      | "signup"
      | "invite"
      | "magiclink"
      | "recovery"
      | "email_change"
      | "email",
  });

  if (error) {
    return NextResponse.redirect(new URL(`/login?error=confirm_failed`, url.origin));
  }

  return NextResponse.redirect(new URL(nextPath, url.origin));
}
