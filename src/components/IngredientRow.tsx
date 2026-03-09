import { Box, Checkbox, Divider, Typography } from "@mui/material";
import type { ChangeEvent } from "react";

type IngredientRowProps = {
  name: string;
  amountText: string;
  checked: boolean;
  showDivider: boolean;
  onCheckedChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function IngredientRow({
  name,
  amountText,
  checked,
  showDivider,
  onCheckedChange,
}: IngredientRowProps) {
  return (
    <Box>
      <Box
        sx={{
          minHeight: 46,
          px: 1.25,
          display: "flex",
          alignItems: "center",
          gap: 0.75,
        }}
      >
        <Checkbox
          size="small"
          checked={checked}
          onChange={onCheckedChange}
          sx={{ p: 0.5 }}
        />
        <Typography variant="body1" sx={{ flex: 1, fontWeight: 500 }}>
          {name}
        </Typography>
        <Typography variant="body1" sx={{ whiteSpace: "nowrap", fontWeight: 500 }}>
          {amountText}
        </Typography>
      </Box>
      {showDivider ? <Divider /> : null}
    </Box>
  );
}
