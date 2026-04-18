"use client";

import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

export function ShoppingListDeleteButton({
  onDelete,
  loading = false,
}: {
  onDelete: () => Promise<void>;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    await onDelete();
    setOpen(false);
  };

  return (
    <>
      <Button
        color="error"
        variant="text"
        onClick={() => setOpen(true)}
        disabled={loading}
      >
        削除
      </Button>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>買い物リストを削除しますか？</DialogTitle>
        <DialogContent>この操作は元に戻せません。</DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} disabled={loading}>
            キャンセル
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void handleDelete()}
            disabled={loading}
          >
            {loading ? "削除中..." : "削除する"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
