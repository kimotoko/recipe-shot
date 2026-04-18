import { NextResponse } from "next/server";
import { getAuthenticatedSupabase, shoppingListsRepository } from "@/lib/shopping-lists/api";
import { createShoppingListInputSchema } from "@/lib/shopping-lists/validation";

const COPY = {
  unauthorized: "\u30ed\u30b0\u30a4\u30f3\u304c\u5fc5\u8981\u3067\u3059\u3002",
  fetchFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u4e00\u89a7\u306e\u53d6\u5f97\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  invalidPayload:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u5165\u529b\u5024\u304c\u4e0d\u6b63\u3067\u3059\u3002",
  createFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u4fdd\u5b58\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
} as const;

const unauthorizedResponse = () =>
  NextResponse.json({ error: COPY.unauthorized }, { status: 401 });

export async function GET() {
  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return unauthorizedResponse();
  }

  try {
    const shoppingLists = await shoppingListsRepository.findMine({ supabase });
    return NextResponse.json({ shoppingLists });
  } catch {
    return NextResponse.json({ error: COPY.fetchFailed }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { supabase, user } = await getAuthenticatedSupabase();

  if (!user) {
    return unauthorizedResponse();
  }

  const body = await request.json().catch(() => null);
  const parsed = createShoppingListInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: COPY.invalidPayload, issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const shoppingList = await shoppingListsRepository.create({
      supabase,
      userId: user.id,
      input: parsed.data,
    });

    return NextResponse.json({ shoppingList }, { status: 201 });
  } catch {
    return NextResponse.json({ error: COPY.createFailed }, { status: 500 });
  }
}
