import AddIcon from "@mui/icons-material/Add";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, Typography } from "@mui/material";
import Image from "next/image";
import { useRef, type ChangeEvent } from "react";

export type ImagePreview = {
  url: string;
  name: string;
};

type ImageUploadAreaProps = {
  previews: ImagePreview[];
  maxFiles?: number;
  disabled?: boolean;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
};

export function ImageUploadArea({
  previews,
  maxFiles = 3,
  disabled = false,
  onAddFiles,
  onRemoveFile,
}: ImageUploadAreaProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const selectedCount = previews.length;
  const isSelected = selectedCount > 0;
  const canAdd = !disabled && selectedCount < maxFiles;

  const handleOpenPicker = () => {
    if (!canAdd) {
      return;
    }
    inputRef.current?.click();
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length > 0) {
      onAddFiles(files);
    }
    event.target.value = "";
  };

  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: isSelected ? "#eef7ff" : "#f4f4f4",
        border: "2px solid",
        borderColor: isSelected ? "secondary.main" : "divider",
        borderRadius: 2,
        p: 2,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {isSelected ? (
          <CheckCircleIcon sx={{ fontSize: 28, color: "secondary.main" }} />
        ) : (
          <CameraAltIcon sx={{ fontSize: 28, color: "text.secondary" }} />
        )}
        <Box>
          <Typography variant="body1" fontWeight={600}>
            レシピ画像をアップロード
          </Typography>
          <Typography variant="caption" color="text.secondary">
            材料が載っている画像をアップロードしてください
          </Typography>
        </Box>
      </Box>

      <Typography variant="body2" fontWeight={600}>
        {selectedCount} / {maxFiles} 枚選択中
      </Typography>
      <Typography variant="caption" color="text.secondary">
        1つのレシピにつき最大{maxFiles}枚まで
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 1,
        }}
      >
        {previews.map((preview, index) => (
          <Box
            key={`${preview.name}-${index}`}
            sx={{
              position: "relative",
              aspectRatio: "1 / 1",
              overflow: "hidden",
              borderRadius: 1.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Image
              src={preview.url}
              alt={preview.name}
              fill
              unoptimized
              style={{ objectFit: "cover" }}
            />
            <IconButton
              size="small"
              disabled={disabled}
              onClick={() => onRemoveFile(index)}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                bgcolor: "rgba(0, 0, 0, 0.55)",
                color: "#fff",
                "&:hover": { bgcolor: "rgba(0, 0, 0, 0.7)" },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}

        {selectedCount < maxFiles ? (
          <Box
            role="button"
            tabIndex={0}
            onClick={handleOpenPicker}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleOpenPicker();
              }
            }}
            sx={{
              aspectRatio: "1 / 1",
              borderRadius: 1.5,
              border: "1px dashed",
              borderColor: "secondary.main",
              bgcolor: "rgba(25, 118, 210, 0.06)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "secondary.main",
              cursor: canAdd ? "pointer" : "default",
            }}
          >
            <AddIcon />
            <Typography variant="caption" fontWeight={600}>
              追加
            </Typography>
          </Box>
        ) : null}
      </Box>

      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/*"
        multiple
        disabled={disabled || selectedCount >= maxFiles}
        onChange={handleInputChange}
      />
    </Box>
  );
}
