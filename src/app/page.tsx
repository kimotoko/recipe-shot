"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Container, Paper, Stack, Typography } from "@mui/material";
import {
  parseVisionRecipeResponse,
  toRecipeExtractionFromVision,
} from "@/lib/recipe/visionParser";
import {
  getRecipeExtractions,
  saveRecipeExtractions,
} from "@/lib/storage/extractionsStorage";
import { AuthStatus } from "@/components/AuthStatus";
import { BottomFixedAction } from "@/components/BottomFixedAction";
import { FlowSteps } from "@/components/FlowSteps";
import { FullScreenLoading } from "@/components/FullScreenLoading";
import { ImageUploadArea } from "@/components/ImageUploadArea";
import { InlineMessage } from "@/components/InlineMessage";
import { SavedShoppingListsPanel } from "@/components/SavedShoppingListsPanel";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_COUNT = 3;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export default function Home() {
  const router = useRouter();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const previews = useMemo(
    () =>
      imageFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [imageFiles],
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  const handleAddFiles = (newFiles: File[]) => {
    if (newFiles.length === 0) {
      return;
    }

    if (newFiles.some((file) => !ALLOWED_IMAGE_MIME_TYPES.has(file.type))) {
      setErrorMessage("JPEG / PNG / WebP の画像のみアップロードできます");
      return;
    }

    if (newFiles.some((file) => file.size > MAX_IMAGE_SIZE_BYTES)) {
      setErrorMessage("画像サイズは5MB以下にしてください");
      return;
    }

    const remaining = MAX_IMAGE_COUNT - imageFiles.length;
    if (remaining <= 0) {
      setErrorMessage("画像は最大3枚まで選択できます");
      return;
    }

    const filesToAdd = newFiles.slice(0, remaining);
    setImageFiles((prev) => [...prev, ...filesToAdd]);

    if (newFiles.length > remaining) {
      setErrorMessage("画像は最大3枚まで選択できます");
      return;
    }

    setErrorMessage(null);
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setImageFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
    setErrorMessage(null);
  };

  const handleAnalyzeClick = async () => {
    if (imageFiles.length === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      imageFiles.forEach((file) => {
        formData.append("images[]", file);
      });

      const response = await fetch("/api/analyze-recipe", {
        method: "POST",
        body: formData,
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : "解析に失敗しました。";
        throw new Error(message);
      }

      const normalized = parseVisionRecipeResponse(result);
      const extraction = toRecipeExtractionFromVision(normalized);
      saveRecipeExtractions([extraction, ...getRecipeExtractions()]);
      router.push(`/edit/${extraction.id}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "解析に失敗しました。しばらくしてから再試行してください。",
      );
      setIsSubmitting(false);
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
          <AuthStatus />
          <SavedShoppingListsPanel />
          <FlowSteps activeStep={0} />

          <Paper elevation={1} sx={{ p: 2.5, borderRadius: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h5" component="h1" fontWeight={700}>
                レシピショット
              </Typography>
              <Typography variant="body2" color="text.secondary">
                レシピ画像を読み取って買い物リストを作成
              </Typography>

              <ImageUploadArea
                previews={previews}
                maxFiles={MAX_IMAGE_COUNT}
                disabled={isSubmitting}
                onAddFiles={handleAddFiles}
                onRemoveFile={handleRemoveFile}
              />

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ lineHeight: 1.6 }}
              >
                ※AIによる解析のため、結果が正確でない場合があります
                <br />
                ※解析は1日3回まで利用できます
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {imageFiles.length > 0 &&
                  `${imageFiles.length} / 3 枚アップロード済み`}
              </Typography>

              <InlineMessage message={errorMessage} />
            </Stack>
          </Paper>
        </Stack>
      </Container>

      <BottomFixedAction
        label={isSubmitting ? "読み取り中..." : "材料を読み取る"}
        onClick={handleAnalyzeClick}
        disabled={imageFiles.length === 0 || isSubmitting}
      />

      <FullScreenLoading
        open={isSubmitting}
        message="レシピを解析しています..."
      />
    </>
  );
}
