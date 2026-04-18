import { ShoppingListsPageContent } from "@/components/ShoppingListsPageContent";

export default function MyShoppingListsPage() {
  return (
    <ShoppingListsPageContent
      title="保存した買い物リスト"
      description="自分で保存した買い物リストの一覧です。お気に入りだけに絞り込めます。"
      nextPath="/my/shopping-lists"
    />
  );
}
