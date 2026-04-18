"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  CircularProgress,
  Container,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { useAuth } from "@/components/AuthProvider";
import { RequireLoginPrompt } from "@/components/RequireLoginPrompt";
import { ShoppingListDeleteButton } from "@/components/ShoppingListDeleteButton";
import { ShoppingListFavoriteButton } from "@/components/ShoppingListFavoriteButton";
import { InlineMessage } from "@/components/InlineMessage";
import type { ShoppingListDetail } from "@/types/shopping-list";

const formatCreatedAt = (value: string): string =>
  new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const formatAmount = (amount: number | null, unit: string | null): string => {
  if (amount === null) {
    return unit ?? "分量未設定";
  }

  return `${amount}${unit ?? ""}`;
};

type SnackbarState = {
  message: string;
  severity: "success" | "error";
} | null;

export function ShoppingListDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [shoppingList, setShoppingList] = useState<ShoppingListDetail | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<SnackbarState>(null);

  useEffect(() => {
    if (!user) {
      setShoppingList(null);
      setErrorMessage(null);
      setIsFetching(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        const response = await fetch(`/api/shopping-lists/${id}`, {
          cache: "no-store",
        });
        const result: unknown = await response.json();

        if (!response.ok) {
          const message =
            typeof result === "object" &&
            result !== null &&
            "error" in result &&
            typeof (result as { error?: unknown }).error === "string"
              ? (result as { error: string }).error
              : "買い物リスト詳細の取得に失敗しました。";
          throw new Error(message);
        }

        const nextShoppingList =
          typeof result === "object" &&
          result !== null &&
          "shoppingList" in result &&
          typeof (result as { shoppingList?: unknown }).shoppingList === "object"
            ? ((result as { shoppingList: ShoppingListDetail }).shoppingList ?? null)
            : null;

        if (!cancelled) {
          setShoppingList(nextShoppingList);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "買い物リスト詳細の取得に失敗しました。",
          );
        }
      } finally {
        if (!cancelled) {
          setIsFetching(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const handleToggleFavorite = async () => {
    if (!shoppingList) {
      return;
    }

    setIsBusy(true);

    try {
      const response = await fetch(`/api/shopping-lists/${id}/favorite`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ favorited: !shoppingList.favorited }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : "お気に入りの更新に失敗しました。";
        throw new Error(message);
      }

      setShoppingList((prev) =>
        prev ? { ...prev, favorited: !prev.favorited } : prev,
      );
      setSnackbar({
        message: shoppingList.favorited
          ? "お気に入りを解除しました。"
          : "お気に入りに追加しました。",
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        message:
          error instanceof Error
            ? error.message
            : "お気に入りの更新に失敗しました。",
        severity: "error",
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    setIsBusy(true);

    try {
      const response = await fetch(`/api/shopping-lists/${id}`, {
        method: "DELETE",
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : "買い物リストの削除に失敗しました。";
        throw new Error(message);
      }

      router.push("/my/shopping-lists");
      router.refresh();
    } catch (error) {
      setSnackbar({
        message:
          error instanceof Error
            ? error.message
            : "買い物リストの削除に失敗しました。",
        severity: "error",
      });
      throw error;
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, sm: 6 } }}>
      <Stack spacing={1.5}>
        {isLoading ? (
          <Paper elevation={1} sx={{ p: 3, borderRadius: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                認証状態を確認しています...
              </Typography>
            </Stack>
          </Paper>
        ) : !user ? (
          <RequireLoginPrompt
            nextPath={`/my/shopping-lists/${id}`}
            title="ログインして買い物リストを確認"
            description="保存済みの詳細を見るにはログインしてください。"
          />
        ) : (
          <>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Button component={Link} href="/my/shopping-lists" variant="text">
                一覧へ戻る
              </Button>
            </Stack>

            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 3 }}>
              <Stack spacing={1.5}>
                <InlineMessage message={errorMessage} />

                {isFetching ? (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CircularProgress size={18} />
                    <Typography variant="body2" color="text.secondary">
                      読み込み中
                    </Typography>
                  </Stack>
                ) : !shoppingList ? (
                  <Typography variant="body2" color="text.secondary">
                    買い物リストが見つかりませんでした。
                  </Typography>
                ) : (
                  <>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="flex-start"
                      justifyContent="space-between"
                    >
                      <Stack spacing={0.5}>
                        <Typography variant="h5" component="h1" fontWeight={700}>
                          {shoppingList.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          レシピ名: {shoppingList.recipeName}
                        </Typography>
                      </Stack>

                      <ShoppingListFavoriteButton
                        favorited={shoppingList.favorited}
                        loading={isBusy}
                        onClick={() => void handleToggleFavorite()}
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      元人数:{" "}
                      {shoppingList.originalServings === null
                        ? "未設定"
                        : `${shoppingList.originalServings}人分`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      作成した人数:{" "}
                      {shoppingList.targetServings === null
                        ? "未設定"
                        : `${shoppingList.targetServings}人分`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      作成日時: {formatCreatedAt(shoppingList.createdAt)}
                    </Typography>

                    <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, bgcolor: "#f7f7f7" }}>
                      <Stack spacing={1.25}>
                        <Typography variant="subtitle1" fontWeight={700}>
                          材料一覧
                        </Typography>
                        {shoppingList.ingredients.map((ingredient, index) => (
                          <Stack
                            key={`${ingredient.name}-${index}`}
                            direction="row"
                            justifyContent="space-between"
                            spacing={1}
                          >
                            <Stack spacing={0.25}>
                              <Typography variant="body1">{ingredient.name}</Typography>
                              {ingredient.note ? (
                                <Typography variant="caption" color="text.secondary">
                                  {ingredient.note}
                                </Typography>
                              ) : null}
                            </Stack>
                            <Typography variant="body2" color="text.secondary">
                              {formatAmount(ingredient.amount, ingredient.unit)}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </Paper>

                    <Stack direction="row" justifyContent="flex-end">
                      <ShoppingListDeleteButton
                        loading={isBusy}
                        onDelete={handleDelete}
                      />
                    </Stack>
                  </>
                )}
              </Stack>
            </Paper>
          </>
        )}
      </Stack>

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {snackbar ? (
          <MuiAlert
            onClose={() => setSnackbar(null)}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </MuiAlert>
        ) : undefined}
      </Snackbar>
    </Container>
  );
}
