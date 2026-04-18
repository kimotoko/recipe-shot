"use client";

import Link from "next/link";
import { Button, Paper, Stack, Typography } from "@mui/material";

export function RequireLoginPrompt({
  nextPath,
  title = "ログインが必要です",
  description = "保存済みの買い物リストを利用するにはログインしてください。",
}: {
  nextPath: string;
  title?: string;
  description?: string;
}) {
  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h6" component="h1" fontWeight={700}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        <Stack direction="row" spacing={1.5}>
          <Button
            component={Link}
            href={`/login?next=${encodeURIComponent(nextPath)}`}
            variant="contained"
          >
            ログインへ
          </Button>
          <Button
            component={Link}
            href={`/signup?next=${encodeURIComponent(nextPath)}`}
            variant="outlined"
          >
            新規登録
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
