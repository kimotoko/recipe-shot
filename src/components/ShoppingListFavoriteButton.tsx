"use client";

import { IconButton, Tooltip } from "@mui/material";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";

export function ShoppingListFavoriteButton({
  favorited,
  loading = false,
  onClick,
}: {
  favorited: boolean;
  loading?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip title={favorited ? "お気に入りを外す" : "お気に入りに追加"}>
      <span>
        <IconButton
          color={favorited ? "secondary" : "default"}
          onClick={onClick}
          disabled={loading}
          aria-label={favorited ? "お気に入りを外す" : "お気に入りに追加"}
        >
          {favorited ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
        </IconButton>
      </span>
    </Tooltip>
  );
}
