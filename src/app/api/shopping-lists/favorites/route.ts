import { NextResponse } from "next/server";
import { getAuthenticatedSupabase, shoppingListsRepository } from "@/lib/shopping-lists/api";

const COPY = {
  unauthorized: "\u30ed\u30b0\u30a4\u30f3\u304c\u5fc5\u8981\u3067\u3059\u3002",
  fetchFailed:
    "\u304a\u6c17\u306b\u5165\u308a\u4e00\u89a7\u306e\u53d6\u5f97\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
} as const;

export async function GET() {
  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return NextResponse.json({ error: COPY.unauthorized }, { status: 401 });
  }

  try {
    const shoppingLists = await shoppingListsRepository.findFavorites({ supabase });
    return NextResponse.json({ shoppingLists });
  } catch {
    return NextResponse.json({ error: COPY.fetchFailed }, { status: 500 });
  }
}
