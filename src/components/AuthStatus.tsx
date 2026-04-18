"use client";

import Link from "next/link";
import { useState } from "react";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import {
  Button,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useAuth } from "@/components/AuthProvider";

const COPY = {
  title: "\u30a2\u30ab\u30a6\u30f3\u30c8",
  unconfigured: "Supabase\u672a\u8a2d\u5b9a",
  checking: "\u8a8d\u8a3c\u72b6\u614b\u3092\u78ba\u8a8d\u4e2d",
  noEmail: "\u30e1\u30fc\u30eb\u30a2\u30c9\u30ec\u30b9\u672a\u8a2d\u5b9a",
  loggedInSuffix: "\u3067\u30ed\u30b0\u30a4\u30f3\u4e2d",
  loggedOutHint:
    "\u30ed\u30b0\u30a4\u30f3\u3059\u308b\u3068\u4fdd\u5b58\u6a5f\u80fd\u304c\u4f7f\u3048\u308b\u3088\u3046\u306b\u306a\u308a\u307e\u3059",
  logout: "\u30ed\u30b0\u30a2\u30a6\u30c8",
  login: "\u30ed\u30b0\u30a4\u30f3",
  signup: "\u65b0\u898f\u767b\u9332",
  menu: "\u30e1\u30cb\u30e5\u30fc",
  myLists: "\u30de\u30a4\u30ea\u30b9\u30c8",
  deleteAccount: "\u9000\u4f1a",
  deleting: "\u9000\u4f1a\u51e6\u7406\u4e2d...",
} as const;

export function AuthStatus() {
  const { isConfigured, isLoading, isMutating, signOut, user, deleteAccount } =
    useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          px: 2,
          py: 1.5,
          borderRadius: 2.5,
          bgcolor: "#ffffff",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
        >
          <Stack spacing={0.25}>
            <Typography variant="subtitle2" fontWeight={700}>
              {COPY.title}
            </Typography>
            {!isConfigured ? (
              <Typography variant="body2" color="text.secondary">
                {COPY.unconfigured}
              </Typography>
            ) : isLoading ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={14} />
                <Typography variant="body2" color="text.secondary">
                  {COPY.checking}
                </Typography>
              </Stack>
            ) : user ? (
              <Typography variant="body2" color="text.secondary">
                {user.email ?? COPY.noEmail} {COPY.loggedInSuffix}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {COPY.loggedOutHint}
              </Typography>
            )}
          </Stack>

          {!isConfigured ? null : isLoading ? (
            <Stack direction="row" spacing={1}>
              <Skeleton variant="rounded" width={96} height={36} />
              <Skeleton variant="circular" width={36} height={36} />
            </Stack>
          ) : user ? (
            <IconButton
              onClick={() => setOpen(true)}
              aria-label={COPY.menu}
              sx={{ alignSelf: { xs: "flex-end", sm: "center" } }}
            >
              <MenuRoundedIcon />
            </IconButton>
          ) : (
            <Stack direction="row" spacing={1}>
              <Button component={Link} href="/login" variant="outlined">
                {COPY.login}
              </Button>
              <Button component={Link} href="/signup" variant="contained">
                {COPY.signup}
              </Button>
            </Stack>
          )}
        </Stack>
      </Paper>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <Stack sx={{ width: 300, p: 2.5 }} spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h6" fontWeight={700}>
              {COPY.menu}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email ?? COPY.noEmail}
            </Typography>
          </Stack>

          <Divider />

          <Button
            component={Link}
            href="/my/shopping-lists"
            variant="outlined"
            onClick={() => setOpen(false)}
          >
            {COPY.myLists}
          </Button>

          <Button
            variant="outlined"
            onClick={() => void signOut().finally(() => setOpen(false))}
            disabled={isMutating}
          >
            {COPY.logout}
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={() => void deleteAccount().finally(() => setOpen(false))}
            disabled={isMutating}
          >
            {isMutating ? COPY.deleting : COPY.deleteAccount}
          </Button>
        </Stack>
      </Drawer>
    </>
  );
}
