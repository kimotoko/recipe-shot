"use client";

import { useEffect, useState } from "react";
import {
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useAuth } from "@/components/AuthProvider";
import { InlineMessage } from "@/components/InlineMessage";
import type { ShoppingListSummary } from "@/types/shopping-list";

const COPY = {
  fetchFailed:
    "\u4fdd\u5b58\u6e08\u307f\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u53d6\u5f97\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  title: "\u4fdd\u5b58\u6e08\u307f\u8cb7\u3044\u7269\u30ea\u30b9\u30c8",
  loading: "\u8aad\u307f\u8fbc\u307f\u4e2d",
  empty: "\u307e\u3060\u4fdd\u5b58\u3055\u308c\u305f\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306f\u3042\u308a\u307e\u305b\u3093\u3002",
  targetServings: "\u4f5c\u6210\u4eba\u6570",
  servingsUnit: "\u4eba\u5206",
  ingredientCount: "\u6750\u6599",
  itemSuffix: "\u4ef6",
  createdPrefix: "\u4f5c\u6210",
} as const;

const formatCreatedAt = (value: string): string =>
  new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const formatSummary = (shoppingList: ShoppingListSummary): string => {
  const servingsText =
    shoppingList.targetServings === null
      ? "\u4eba\u6570\u60c5\u5831\u306a\u3057"
      : `${COPY.targetServings} ${shoppingList.targetServings}${COPY.servingsUnit}`;

  return `${servingsText} / ${COPY.ingredientCount} ${shoppingList.ingredientCount}${COPY.itemSuffix} / ${COPY.createdPrefix} ${formatCreatedAt(shoppingList.createdAt)}`;
};

export function SavedShoppingListsPanel() {
  const { user } = useAuth();
  const [shoppingLists, setShoppingLists] = useState<ShoppingListSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setShoppingLists([]);
      setErrorMessage(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch("/api/shopping-lists", {
          method: "GET",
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
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return null;
  }

  return (
    <Paper elevation={1} sx={{ p: 2.5, borderRadius: 3 }}>
      <Stack spacing={1.5}>
        <Typography variant="h6" component="h2" fontWeight={700}>
          {COPY.title}
        </Typography>

        <InlineMessage message={errorMessage} />

        {isLoading ? (
          <Stack direction="row" spacing={1} alignItems="center">
            <CircularProgress size={16} />
            <Typography variant="body2" color="text.secondary">
              {COPY.loading}
            </Typography>
          </Stack>
        ) : shoppingLists.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {COPY.empty}
          </Typography>
        ) : (
          <List disablePadding>
            {shoppingLists.map((shoppingList, index) => (
              <ListItem
                key={shoppingList.id}
                disableGutters
                divider={index < shoppingLists.length - 1}
                sx={{ py: 1.25 }}
              >
                <ListItemText
                  primary={shoppingList.title}
                  secondary={formatSummary(shoppingList)}
                />
              </ListItem>
            ))}
          </List>
        )}
      </Stack>
    </Paper>
  );
}
