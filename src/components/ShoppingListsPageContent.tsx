"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Button,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  Paper,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { useAuth } from "@/components/AuthProvider";
import { RequireLoginPrompt } from "@/components/RequireLoginPrompt";
import { ShoppingListDeleteButton } from "@/components/ShoppingListDeleteButton";
import { ShoppingListFavoriteButton } from "@/components/ShoppingListFavoriteButton";
import { InlineMessage } from "@/components/InlineMessage";
import type { ShoppingListSummary } from "@/types/shopping-list";

const COPY = {
  fetchFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u53d6\u5f97\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  updatingFavorite:
    "\u304a\u6c17\u306b\u5165\u308a\u306e\u66f4\u65b0\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  deleting:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u524a\u9664\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  deleted: "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u3092\u524a\u9664\u3057\u307e\u3057\u305f\u3002",
  favorited: "\u304a\u6c17\u306b\u5165\u308a\u306b\u8ffd\u52a0\u3057\u307e\u3057\u305f\u3002",
  unfavorited: "\u304a\u6c17\u306b\u5165\u308a\u3092\u89e3\u9664\u3057\u307e\u3057\u305f\u3002",
  checkingAuth: "\u8a8d\u8a3c\u72b6\u614b\u3092\u78ba\u8a8d\u3057\u3066\u3044\u307e\u3059...",
  loading: "\u8aad\u307f\u8fbc\u307f\u4e2d",
  favoritesOnly: "\u304a\u6c17\u306b\u5165\u308a\u306e\u307f\u8868\u793a",
  emptyFavorites:
    "\u304a\u6c17\u306b\u5165\u308a\u306e\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093\u3002",
  emptyDefault:
    "\u307e\u3060\u4fdd\u5b58\u3055\u308c\u305f\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306f\u3042\u308a\u307e\u305b\u3093\u3002",
  recipeName: "\u30ec\u30b7\u30d4\u540d",
  servingsUnset: "\u4eba\u6570\u672a\u8a2d\u5b9a",
  servingsSuffix: "\u4eba\u524d",
  ingredientCount: "\u6750\u6599",
  countSuffix: "\u4ef6",
  createdAt: "\u4f5c\u6210\u65e5",
  detail: "\u8a73\u7d30\u3092\u898b\u308b",
} as const;

const formatCreatedAt = (value: string): string =>
  new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(new Date(value));

type SnackbarState = {
  message: string;
  severity: "success" | "error";
} | null;

export function ShoppingListsPageContent({
  title,
  description,
  nextPath,
}: {
  title: string;
  description: string;
  nextPath: string;
}) {
  const { user, isLoading } = useAuth();
  const [shoppingLists, setShoppingLists] = useState<ShoppingListSummary[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<SnackbarState>(null);

  useEffect(() => {
    if (!user) {
      setShoppingLists([]);
      setErrorMessage(null);
      setIsFetching(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        const response = await fetch("/api/shopping-lists", { cache: "no-store" });
        const result: unknown = await response.json();

        if (!response.ok) {
          const message =
            typeof result === "object" &&
            result !== null &&
            "error" in result &&
            typeof (result as { error?: unknown }).error === "string"
              ? (result as { error: string }).error
              : COPY.fetchFailed;
          throw new Error(message);
        }

        const nextShoppingLists =
          typeof result === "object" &&
          result !== null &&
          "shoppingLists" in result &&
          Array.isArray((result as { shoppingLists?: unknown[] }).shoppingLists)
            ? (result as { shoppingLists: ShoppingListSummary[] }).shoppingLists
            : [];

        if (!cancelled) {
          setShoppingLists(nextShoppingLists);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : COPY.fetchFailed,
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
  }, [user]);

  const visibleShoppingLists = useMemo(() => {
    if (!favoritesOnly) {
      return shoppingLists;
    }

    return shoppingLists.filter((item) => item.favorited);
  }, [favoritesOnly, shoppingLists]);

  const handleToggleFavorite = async (shoppingList: ShoppingListSummary) => {
    setBusyId(shoppingList.id);
    setErrorMessage(null);

    try {
      const response = await fetch(
        `/api/shopping-lists/${shoppingList.id}/favorite`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ favorited: !shoppingList.favorited }),
        },
      );
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : COPY.updatingFavorite;
        throw new Error(message);
      }

      setShoppingLists((prev) =>
        prev.map((item) =>
          item.id === shoppingList.id
            ? { ...item, favorited: !item.favorited }
            : item,
        ),
      );
      setSnackbar({
        message: shoppingList.favorited ? COPY.unfavorited : COPY.favorited,
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        message:
          error instanceof Error ? error.message : COPY.updatingFavorite,
        severity: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setErrorMessage(null);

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
            : COPY.deleting;
        throw new Error(message);
      }

      setShoppingLists((prev) => prev.filter((item) => item.id !== id));
      setSnackbar({
        message: COPY.deleted,
        severity: "success",
      });
    } catch (error) {
      setSnackbar({
        message: error instanceof Error ? error.message : COPY.deleting,
        severity: "error",
      });
      throw error;
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, sm: 6 } }}>
      <Stack spacing={1.5}>
        <Paper elevation={1} sx={{ p: 2.5, borderRadius: 3 }}>
          <Stack spacing={0.75}>
            <Typography variant="h5" component="h1" fontWeight={700}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Stack>
        </Paper>

        {isLoading ? (
          <Paper elevation={1} sx={{ p: 3, borderRadius: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                {COPY.checkingAuth}
              </Typography>
            </Stack>
          </Paper>
        ) : !user ? (
          <RequireLoginPrompt nextPath={nextPath} />
        ) : (
          <Paper elevation={1} sx={{ p: 2.5, borderRadius: 3 }}>
            <Stack spacing={1.5}>
              <FormControlLabel
                control={
                  <Switch
                    checked={favoritesOnly}
                    onChange={(event) => setFavoritesOnly(event.target.checked)}
                    color="secondary"
                  />
                }
                label={COPY.favoritesOnly}
              />

              <InlineMessage message={errorMessage} />

              {isFetching ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={18} />
                  <Typography variant="body2" color="text.secondary">
                    {COPY.loading}
                  </Typography>
                </Stack>
              ) : visibleShoppingLists.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {favoritesOnly ? COPY.emptyFavorites : COPY.emptyDefault}
                </Typography>
              ) : (
                <Stack divider={<Divider flexItem />}>
                  {visibleShoppingLists.map((shoppingList) => (
                    <Stack key={shoppingList.id} spacing={1.25} sx={{ py: 0.5 }}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Stack spacing={0.5}>
                          <Typography variant="subtitle1" fontWeight={700}>
                            {shoppingList.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {COPY.recipeName}: {shoppingList.recipeName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {shoppingList.targetServings === null
                              ? COPY.servingsUnset
                              : `${shoppingList.targetServings}${COPY.servingsSuffix}`}{" "}
                            / {COPY.ingredientCount} {shoppingList.ingredientCount}
                            {COPY.countSuffix} / {COPY.createdAt}{" "}
                            {formatCreatedAt(shoppingList.createdAt)}
                          </Typography>
                        </Stack>

                        <ShoppingListFavoriteButton
                          favorited={shoppingList.favorited}
                          loading={busyId === shoppingList.id}
                          onClick={() => void handleToggleFavorite(shoppingList)}
                        />
                      </Stack>

                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button
                          component={Link}
                          href={`/my/shopping-lists/${shoppingList.id}`}
                          variant="outlined"
                          size="small"
                        >
                          {COPY.detail}
                        </Button>
                        <ShoppingListDeleteButton
                          loading={busyId === shoppingList.id}
                          onDelete={() => handleDelete(shoppingList.id)}
                        />
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>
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
