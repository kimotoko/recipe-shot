import { NextResponse } from "next/server";
import { getAuthenticatedSupabase, shoppingListsRepository } from "@/lib/shopping-lists/api";
import { shoppingListIdParamsSchema } from "@/lib/shopping-lists/validation";

const COPY = {
  unauthorized: "\u30ed\u30b0\u30a4\u30f3\u304c\u5fc5\u8981\u3067\u3059\u3002",
  invalidId: "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8ID\u304c\u4e0d\u6b63\u3067\u3059\u3002",
  notFound: "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093\u3002",
  fetchFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u8a73\u7d30\u306e\u53d6\u5f97\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  deleteFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u524a\u9664\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
} as const;

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, context: Context) {
  const params = await context.params;
  const parsedParams = shoppingListIdParamsSchema.safeParse(params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: COPY.invalidId }, { status: 400 });
  }

  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return NextResponse.json({ error: COPY.unauthorized }, { status: 401 });
  }

  try {
    const shoppingList = await shoppingListsRepository.findDetailById({
      supabase,
      id: parsedParams.data.id,
    });

    if (!shoppingList) {
      return NextResponse.json({ error: COPY.notFound }, { status: 404 });
    }

    return NextResponse.json({ shoppingList });
  } catch {
    return NextResponse.json({ error: COPY.fetchFailed }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: Context) {
  const params = await context.params;
  const parsedParams = shoppingListIdParamsSchema.safeParse(params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: COPY.invalidId }, { status: 400 });
  }

  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return NextResponse.json({ error: COPY.unauthorized }, { status: 401 });
  }

  try {
    const deleted = await shoppingListsRepository.delete({
      supabase,
      id: parsedParams.data.id,
    });

    if (!deleted) {
      return NextResponse.json({ error: COPY.notFound }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: COPY.deleteFailed }, { status: 500 });
  }
}
