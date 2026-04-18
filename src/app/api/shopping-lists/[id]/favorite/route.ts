import { NextResponse } from "next/server";
import { getAuthenticatedSupabase, shoppingListsRepository } from "@/lib/shopping-lists/api";
import {
  shoppingListIdParamsSchema,
  toggleFavoriteInputSchema,
} from "@/lib/shopping-lists/validation";

const COPY = {
  unauthorized: "\u30ed\u30b0\u30a4\u30f3\u304c\u5fc5\u8981\u3067\u3059\u3002",
  invalidId: "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8ID\u304c\u4e0d\u6b63\u3067\u3059\u3002",
  invalidPayload:
    "\u304a\u6c17\u306b\u5165\u308a\u5909\u66f4\u306e\u5165\u529b\u5024\u304c\u4e0d\u6b63\u3067\u3059\u3002",
  notFound: "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093\u3002",
  updateFailed:
    "\u304a\u6c17\u306b\u5165\u308a\u306e\u66f4\u65b0\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
} as const;

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: Context) {
  const params = await context.params;
  const parsedParams = shoppingListIdParamsSchema.safeParse(params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: COPY.invalidId }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsedBody = toggleFavoriteInputSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(
      { error: COPY.invalidPayload, issues: parsedBody.error.flatten() },
      { status: 400 },
    );
  }

  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return NextResponse.json({ error: COPY.unauthorized }, { status: 401 });
  }

  try {
    const shoppingList = await shoppingListsRepository.toggleFavorite({
      supabase,
      input: {
        id: parsedParams.data.id,
        favorited: parsedBody.data.favorited,
      },
    });

    return NextResponse.json({ shoppingList });
  } catch (error) {
    if (error instanceof Error && error.message === "not_found") {
      return NextResponse.json({ error: COPY.notFound }, { status: 404 });
    }

    return NextResponse.json({ error: COPY.updateFailed }, { status: 500 });
  }
}
