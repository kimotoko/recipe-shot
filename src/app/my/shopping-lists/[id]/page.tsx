import { ShoppingListDetailContent } from "@/components/ShoppingListDetailContent";

export default async function ShoppingListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ShoppingListDetailContent id={id} />;
}
