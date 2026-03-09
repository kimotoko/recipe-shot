"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Container,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { RecipeExtraction } from "@/types/recipe";
import { createShoppingItemsFromIngredients } from "@/lib/recipe/format";
import { getRecipeExtractions } from "@/lib/storage/extractionsStorage";
import { FlowSteps } from "@/components/FlowSteps";
import { BottomFixedAction } from "@/components/BottomFixedAction";
import { InlineMessage } from "@/components/InlineMessage";
import { IngredientRow } from "@/components/IngredientRow";

export default function ShoppingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [recipe] = useState<RecipeExtraction | null>(() =>
    getRecipeExtractions().find((item) => item.id === params.id) ?? null,
  );
  const [targetServings, setTargetServings] = useState<number>(
    recipe?.originalServings ?? 1,
  );
  const [checkedById, setCheckedById] = useState<Record<string, boolean>>({});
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
          <InlineMessage severity="warning" message="レシピが見つかりませんでした。" />
          <Button variant="contained" onClick={() => router.push("/")}>
            ホームに戻る
          </Button>
        </Stack>
      </Container>
    );
  }

  const hasNoIngredients = items.length === 0;
  const hasInvalidServings = recipe.originalServings <= 0;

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
            {recipe.title}の買い物リスト
          </Typography>

          <InlineMessage
            severity="warning"
            message={
              hasInvalidServings
                ? "元人数が未設定のため、分量は元テキストを優先表示しています。"
                : null
            }
          />

          <InlineMessage
            severity="info"
            message={
              hasNoIngredients
                ? "材料がありません。前の画面に戻って材料を追加してください。"
                : null
            }
          />

          <Typography variant="body2" color="text.secondary">
            元の分量:{" "}
            <Typography component="span" sx={{ fontWeight: 700, color: "text.primary" }}>
              {recipe.originalServings}人分
            </Typography>
          </Typography>

          <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, bgcolor: "#f6f6f6" }}>
            <TextField
              label="作りたい人数"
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

          <Paper elevation={1} sx={{ borderRadius: 2.5, overflow: "hidden" }}>
            {items.map((item, index) => (
              <IngredientRow
                key={item.id}
                name={item.name}
                amountText={item.amountText}
                checked={item.checked}
                showDivider={index < items.length - 1}
                onCheckedChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setCheckedById((prev) => ({ ...prev, [item.id]: event.target.checked }))
                }
              />
            ))}
          </Paper>
        </Stack>
      </Container>

      <BottomFixedAction label="ホームへ戻る" onClick={() => router.push("/")} />
    </>
  );
}
