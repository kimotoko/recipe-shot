"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

type AuthFormMode = "login" | "signup";

const COPY = {
  loginTitle: "\u30ed\u30b0\u30a4\u30f3",
  signupTitle: "\u65b0\u898f\u767b\u9332",
  loginDescription:
    "\u4fdd\u5b58\u3057\u305f\u8cb7\u3044\u7269\u30ea\u30b9\u30c8\u3092\u4f7f\u3046\u306b\u306f\u30ed\u30b0\u30a4\u30f3\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
  signupDescription:
    "\u30e1\u30fc\u30eb\u30a2\u30c9\u30ec\u30b9\u3068\u30d1\u30b9\u30ef\u30fc\u30c9\u3067\u30a2\u30ab\u30a6\u30f3\u30c8\u3092\u4f5c\u6210\u3057\u307e\u3059\u3002",
  envWarning:
    "NEXT_PUBLIC_SUPABASE_URL \u3068 NEXT_PUBLIC_SUPABASE_ANON_KEY \u3092\u8a2d\u5b9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
  email: "\u30e1\u30fc\u30eb\u30a2\u30c9\u30ec\u30b9",
  password: "\u30d1\u30b9\u30ef\u30fc\u30c9",
  genericError: "\u8a8d\u8a3c\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002",
  confirmMailSent:
    "\u78ba\u8a8d\u30e1\u30fc\u30eb\u3092\u9001\u4fe1\u3057\u307e\u3057\u305f\u3002\u30e1\u30fc\u30eb\u5185\u30ea\u30f3\u30af\u3092\u958b\u3044\u3066\u767b\u9332\u3092\u5b8c\u4e86\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
  confirmFailed:
    "\u30e1\u30fc\u30eb\u78ba\u8a8d\u306b\u5931\u6557\u3057\u307e\u3057\u305f\u3002\u518d\u5ea6\u767b\u9332\u307e\u305f\u306f\u30ed\u30b0\u30a4\u30f3\u3092\u8a66\u3057\u3066\u304f\u3060\u3055\u3044\u3002",
  signingUp: "\u767b\u9332\u4e2d...",
  signingIn: "\u30ed\u30b0\u30a4\u30f3\u4e2d...",
  signupSubmit: "\u65b0\u898f\u767b\u9332\u3059\u308b",
  loginSubmit: "\u30ed\u30b0\u30a4\u30f3\u3059\u308b",
  hasAccount: "\u3059\u3067\u306b\u30a2\u30ab\u30a6\u30f3\u30c8\u3092\u304a\u6301\u3061\u3067\u3059\u304b\uff1f",
  noAccount: "\u30a2\u30ab\u30a6\u30f3\u30c8\u3092\u304a\u6301\u3061\u3067\u306a\u3044\u3067\u3059\u304b\uff1f",
  toLogin: "\u30ed\u30b0\u30a4\u30f3\u3078",
  toSignup: "\u65b0\u898f\u767b\u9332\u3078",
} as const;

const resolveRedirectPath = (nextPath: string | null): string => {
  if (!nextPath || !nextPath.startsWith("/")) {
    return "/";
  }

  return nextPath;
};

export function AuthForm({
  mode,
  nextPath,
  authError,
}: {
  mode: AuthFormMode;
  nextPath?: string | null;
  authError?: string | null;
}) {
  const router = useRouter();
  const resolvedNextPath = resolveRedirectPath(nextPath ?? null);
  const isSignup = mode === "signup";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isConfigured = hasSupabaseEnv();

  const initialErrorMessage =
    authError === "confirm_failed" ? COPY.confirmFailed : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isConfigured || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();

      if (isSignup) {
        const emailRedirectTo =
          typeof window === "undefined"
            ? undefined
            : `${window.location.origin}/auth/confirm?next=${encodeURIComponent(resolvedNextPath)}`;

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo,
          },
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          router.replace(resolvedNextPath);
          router.refresh();
          return;
        }

        setSuccessMessage(COPY.confirmMailSent);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      router.replace(resolvedNextPath);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : COPY.genericError,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 3 }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h5" component="h1" fontWeight={700}>
            {isSignup ? COPY.signupTitle : COPY.loginTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            {isSignup ? COPY.signupDescription : COPY.loginDescription}
          </Typography>
        </Box>

        {!isConfigured ? (
          <Alert severity="warning">{COPY.envWarning}</Alert>
        ) : null}

        {initialErrorMessage ? (
          <Alert severity="error">{initialErrorMessage}</Alert>
        ) : null}

        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label={COPY.email}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              fullWidth
            />
            <TextField
              label={COPY.password}
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              inputProps={{ minLength: 8 }}
              fullWidth
            />

            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
            {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}

            <Button
              type="submit"
              variant="contained"
              disabled={!isConfigured || isSubmitting}
            >
              {isSubmitting
                ? isSignup
                  ? COPY.signingUp
                  : COPY.signingIn
                : isSignup
                  ? COPY.signupSubmit
                  : COPY.loginSubmit}
            </Button>
          </Stack>
        </form>

        <Typography variant="body2" color="text.secondary">
          {isSignup ? COPY.hasAccount : COPY.noAccount}{" "}
          <MuiLink
            component={Link}
            href={
              isSignup
                ? `/login?next=${encodeURIComponent(resolvedNextPath)}`
                : `/signup?next=${encodeURIComponent(resolvedNextPath)}`
            }
            underline="hover"
          >
            {isSignup ? COPY.toLogin : COPY.toSignup}
          </MuiLink>
        </Typography>
      </Stack>
    </Paper>
  );
}
