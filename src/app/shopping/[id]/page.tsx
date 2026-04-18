"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Container,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  TextField,
  Typography,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import { useAuth } from "@/components/AuthProvider";
import { BottomFixedAction } from "@/components/BottomFixedAction";
import { FlowSteps } from "@/components/FlowSteps";
import { IngredientRow } from "@/components/IngredientRow";
import { InlineMessage } from "@/components/InlineMessage";
import { createShoppingItemsFromIngredients } from "@/lib/recipe/format";
import { buildShoppingListCreatePayload } from "@/lib/shopping-lists/serializers";
import { getRecipeExtractions } from "@/lib/storage/extractionsStorage";
import type { RecipeExtraction } from "@/types/recipe";

const COPY = {
  recipeNotFound: "\u30ec\u30b7\u30d4\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093\u3067\u3057\u305f\u3002",
  backHome: "\u30db\u30fc\u30e0\u306b\u623b\u308b",
  titleSuffix: "\u306e\u8cb7\u3044\u7269\u30ea\u30b9\u30c8",
  invalidServings:
    "\u5143\u4eba\u6570\u304c\u672a\u8a2d\u5b9a\u306e\u305f\u3081\u3001\u5206\u91cf\u306f\u5143\u30c6\u30ad\u30b9\u30c8\u3092\u512a\u5148\u8868\u793a\u3057\u3066\u3044\u307e\u3059\u3002",
  noIngredients:
    "\u6750\u6599\u304c\u3042\u308a\u307e\u305b\u3093\u3002\u524d\u306e\u753b\u9762\u306b\u623b\u3063\u3066\u6750\u6599\u3092\u8ffd\u52a0\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
  saveFailed:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u306e\u4fdd\u5b58\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  saveSuccess:
    "\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u3092\u4fdd\u5b58\u3057\u307e\u3057\u305f\u3002",
  originalServings: "\u5143\u306e\u5206\u91cf:",
  servingsUnit: "\u4eba\u5206",
  targetServingsLabel: "\u4f5c\u308a\u305f\u3044\u4eba\u6570",
  saveButton: "\u3053\u306e\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u3092\u4fdd\u5b58",
  savingButton: "\u4fdd\u5b58\u4e2d...",
  loginRequired:
    "\u4fdd\u5b58\u3059\u308b\u306b\u306f\u30ed\u30b0\u30a4\u30f3\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
} as const;

export default function ShoppingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [recipe] = useState<RecipeExtraction | null>(() =>
    getRecipeExtractions().find((item) => item.id === params.id) ?? null,
  );
  const [targetServings, setTargetServings] = useState<number>(
    recipe?.originalServings ?? 1,
  );
  const [checkedById, setCheckedById] = useState<Record<string, boolean>>({});
  const [isSavingToSupabase, setIsSavingToSupabase] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  const servingOptions = Array.from({ length: 10 }, (_, index) => index + 1);

  const items = useMemo(() => {
    if (!recipe) {
      return [];
    }

    return createShoppingItemsFromIngredients(
      recipe.ingredients,
      recipe.originalServings,
      targetServings,
    ).map((item) => ({
      ...item,
      checked: checkedById[item.id] ?? false,
    }));
  }, [checkedById, recipe, targetServings]);

  if (!recipe) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 8 } }}>
        <Stack spacing={2}>
          <InlineMessage severity="warning" message={COPY.recipeNotFound} />
          <Button variant="contained" onClick={() => router.push("/")}>
            {COPY.backHome}
          </Button>
        </Stack>
      </Container>
    );
  }

  const hasNoIngredients = items.length === 0;
  const hasInvalidServings = recipe.originalServings <= 0;

  const handleSaveShoppingList = async () => {
    if (!user || isSavingToSupabase) {
      return;
    }

    setIsSavingToSupabase(true);
    setSaveMessage(null);
    setSaveErrorMessage(null);

    try {
      const response = await fetch("/api/shopping-lists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          buildShoppingListCreatePayload({
            recipe,
            targetServings,
          }),
        ),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : COPY.saveFailed;
        throw new Error(message);
      }

      setSaveMessage(COPY.saveSuccess);
    } catch (error) {
      setSaveErrorMessage(
        error instanceof Error ? error.message : COPY.saveFailed,
      );
    } finally {
      setIsSavingToSupabase(false);
    }
  };

  return (
    <>
      <Container
        maxWidth="sm"
        sx={{
          py: { xs: 2, sm: 6 },
          pb: { xs: "calc(104px + env(safe-area-inset-bottom))", sm: 6 },
        }}
      >
        <Stack spacing={1.5}>
          <FlowSteps activeStep={2} />

          <Typography variant="h5" component="h1" fontWeight={700}>
            {recipe.title}
            {COPY.titleSuffix}
          </Typography>

          <InlineMessage
            severity="warning"
            message={hasInvalidServings ? COPY.invalidServings : null}
          />

          <InlineMessage
            severity="info"
            message={hasNoIngredients ? COPY.noIngredients : null}
          />

          <InlineMessage message={saveErrorMessage} />

          <Typography variant="body2" color="text.secondary">
            {COPY.originalServings}{" "}
            <Typography
              component="span"
              sx={{ fontWeight: 700, color: "text.primary" }}
            >
              {recipe.originalServings}
              {COPY.servingsUnit}
            </Typography>
          </Typography>

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, bgcolor: "#f6f6f6" }}>
            <TextField
              label={COPY.targetServingsLabel}
              select
              value={targetServings}
              onChange={(event) => setTargetServings(Number(event.target.value))}
              fullWidth
              size="small"
            >
              {servingOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Paper>

          {isLoading ? (
            <Skeleton variant="rounded" width="100%" height={44} />
          ) : user ? (
            <Button
              variant="outlined"
              onClick={() => void handleSaveShoppingList()}
              disabled={isSavingToSupabase || hasNoIngredients}
            >
              {isSavingToSupabase ? COPY.savingButton : COPY.saveButton}
            </Button>
          ) : (
            <Tooltip
              title="会員登録またはログインすると保存できます"
              placement="top"
              arrow
            >
              <span style={{ display: "block", width: "100%" }}>
                <Button variant="outlined" disabled fullWidth>
                  {COPY.saveButton}
                </Button>
              </span>
            </Tooltip>
          )}

          <Paper elevation={1} sx={{ borderRadius: 2.5, overflow: "hidden" }}>
            {items.map((item, index) => (
              <IngredientRow
                key={item.id}
                name={item.name}
                amountText={item.amountText}
                checked={item.checked}
                showDivider={index < items.length - 1}
                onCheckedChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setCheckedById((prev) => ({
                    ...prev,
                    [item.id]: event.target.checked,
                  }))
                }
              />
            ))}
          </Paper>
        </Stack>
      </Container>

      <BottomFixedAction label={COPY.backHome} onClick={() => router.push("/")} />

      <Snackbar
        open={Boolean(saveMessage)}
        autoHideDuration={3000}
        onClose={() => setSaveMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {saveMessage ? (
          <MuiAlert
            onClose={() => setSaveMessage(null)}
            severity="success"
            variant="filled"
            sx={{ width: "100%" }}
          >
            {saveMessage}
          </MuiAlert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
