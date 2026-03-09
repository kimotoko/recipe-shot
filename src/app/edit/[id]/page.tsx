"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Checkbox,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import type { Ingredient, RecipeExtraction } from "@/types/recipe";
import { generateId } from "@/lib/utils/id";
import {
  getRecipeExtractions,
  saveRecipeExtractions,
} from "@/lib/storage/extractionsStorage";
import { FlowSteps } from "@/components/FlowSteps";
import { BottomFixedAction } from "@/components/BottomFixedAction";
import { InlineMessage } from "@/components/InlineMessage";

const createEmptyIngredient = (sortOrder: number): Ingredient => ({
  id: generateId(),
  name: "",
  originalAmountText: "",
  amountValue: null,
  unit: null,
  scalable: true,
  note: null,
  sortOrder,
});

const formatIngredientAmount = (ingredient: Ingredient): string =>
  ingredient.originalAmountText || "分量未入力";

export default function EditRecipePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [recipe, setRecipe] = useState<RecipeExtraction | null>(() =>
    getRecipeExtractions().find((item) => item.id === params.id) ?? null,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [editingIngredientId, setEditingIngredientId] = useState<string | null>(null);

  const editingIngredient = useMemo(
    () =>
      recipe && editingIngredientId
        ? recipe.ingredients.find((item) => item.id === editingIngredientId) ?? null
        : null,
    [editingIngredientId, recipe],
  );

  const updateIngredient = (
    ingredientId: string,
    updater: (prev: Ingredient) => Ingredient,
  ) => {
    setRecipe((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        ingredients: prev.ingredients.map((item) =>
          item.id === ingredientId ? updater(item) : item,
        ),
      };
    });
  };

  const handleAddIngredient = () => {
    setRecipe((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        ingredients: [...prev.ingredients, createEmptyIngredient(prev.ingredients.length)],
      };
    });
  };

  const handleRemoveIngredient = (ingredientId: string) => {
    setRecipe((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        ingredients: prev.ingredients
          .filter((item) => item.id !== ingredientId)
          .map((item, index) => ({ ...item, sortOrder: index })),
      };
    });
    setEditingIngredientId(null);
  };

  const handleSave = () => {
    if (!recipe) {
      return;
    }

    setIsSaving(true);

    const updatedRecipe: RecipeExtraction = {
      ...recipe,
      ingredients: recipe.ingredients.map((item, index) => ({ ...item, sortOrder: index })),
      originalServings: recipe.originalServings > 0 ? recipe.originalServings : 1,
      updatedAt: new Date().toISOString(),
    };

    const all = getRecipeExtractions();
    const exists = all.some((item) => item.id === updatedRecipe.id);
    const next = exists
      ? all.map((item) => (item.id === updatedRecipe.id ? updatedRecipe : item))
      : [updatedRecipe, ...all];

    saveRecipeExtractions(next);
    router.push(`/shopping/${updatedRecipe.id}`);
  };

  if (!recipe) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 8 } }}>
        <Stack spacing={2}>
          <InlineMessage severity="warning" message="解析結果が見つかりませんでした。" />
          <Button variant="contained" onClick={() => router.push("/")}>
            ホームに戻る
          </Button>
        </Stack>
      </Container>
    );
  }

  const hasNoIngredients = recipe.ingredients.length === 0;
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
          <FlowSteps activeStep={1} />

          <Typography variant="h5" component="h1" fontWeight={700}>
            内容確認
          </Typography>

          <InlineMessage
            severity="warning"
            message={
              hasInvalidServings
                ? "元人数が未設定です。1以上の人数を入力してください。"
                : null
            }
          />

          <InlineMessage
            severity="info"
            message={
              hasNoIngredients
                ? "材料が0件です。下の「材料を追加」から入力してください。"
                : null
            }
          />

          <Paper elevation={1} sx={{ p: 2, borderRadius: 2.5 }}>
            <Stack spacing={1.5}>
              <TextField
                label="料理名"
                value={recipe.title}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setRecipe((prev) => (prev ? { ...prev, title: event.target.value } : prev))
                }
                fullWidth
                size="small"
              />
              <TextField
                label="元人数"
                type="number"
                value={recipe.originalServings}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setRecipe((prev) =>
                    prev
                      ? {
                          ...prev,
                          originalServings: Number(event.target.value) || 0,
                        }
                      : prev,
                  )
                }
                inputProps={{ min: 1 }}
                fullWidth
                size="small"
              />
            </Stack>
          </Paper>

          <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 2.5 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#f3f3f3" }}>
                  <TableCell sx={{ fontWeight: 700 }}>材料</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>分量</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recipe.ingredients.map((ingredient, index) => (
                  <TableRow
                    key={ingredient.id}
                    hover
                    onClick={() => setEditingIngredientId(ingredient.id)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>{ingredient.name || `材料 ${index + 1}`}</TableCell>
                    <TableCell sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      {formatIngredientAmount(ingredient)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Button variant="outlined" onClick={handleAddIngredient}>
            材料を追加
          </Button>
        </Stack>
      </Container>

      <BottomFixedAction
        label={isSaving ? "保存中..." : "買い物リストへ進む"}
        onClick={handleSave}
        disabled={isSaving}
      />

      <Dialog open={Boolean(editingIngredient)} onClose={() => setEditingIngredientId(null)} fullWidth>
        <DialogTitle>材料を編集</DialogTitle>
        <DialogContent>
          {editingIngredient ? (
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <TextField
                label="材料名"
                value={editingIngredient.name}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  updateIngredient(editingIngredient.id, (prev) => ({ ...prev, name: event.target.value }))
                }
                fullWidth
                size="small"
              />
              <TextField
                label="表示分量"
                value={editingIngredient.originalAmountText}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  updateIngredient(editingIngredient.id, (prev) => ({
                    ...prev,
                    originalAmountText: event.target.value,
                  }))
                }
                fullWidth
                size="small"
              />
              <Stack direction="row" spacing={1.5}>
                <TextField
                  label="数値"
                  type="number"
                  value={editingIngredient.amountValue ?? ""}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateIngredient(editingIngredient.id, (prev) => ({
                      ...prev,
                      amountValue: event.target.value === "" ? null : Number(event.target.value),
                    }))
                  }
                  fullWidth
                  size="small"
                />
                <TextField
                  label="単位"
                  value={editingIngredient.unit ?? ""}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    updateIngredient(editingIngredient.id, (prev) => ({
                      ...prev,
                      unit: event.target.value.trim() === "" ? null : event.target.value,
                    }))
                  }
                  fullWidth
                  size="small"
                />
              </Stack>
              <TextField
                label="メモ"
                value={editingIngredient.note ?? ""}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  updateIngredient(editingIngredient.id, (prev) => ({
                    ...prev,
                    note: event.target.value.trim() === "" ? null : event.target.value,
                  }))
                }
                fullWidth
                size="small"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={editingIngredient.scalable}
                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                      updateIngredient(editingIngredient.id, (prev) => ({
                        ...prev,
                        scalable: event.target.checked,
                      }))
                    }
                  />
                }
                label="人数変更でスケールする"
              />
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button
            color="error"
            onClick={() =>
              editingIngredient
                ? handleRemoveIngredient(editingIngredient.id)
                : undefined
            }
          >
            削除
          </Button>
          <Button onClick={() => setEditingIngredientId(null)}>閉じる</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
