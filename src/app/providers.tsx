"use client";

import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { AuthProvider } from "@/components/AuthProvider";
import type { AuthUserSummary } from "@/types/auth";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#f4b823",
      dark: "#d79d13",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#2f86dc",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f3f3f3",
      paper: "#ffffff",
    },
    text: {
      primary: "#1b1b1b",
      secondary: "#666666",
    },
    divider: "#e6e6e6",
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily:
      "'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Noto Sans JP', sans-serif",
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
        containedPrimary: {
          background: "linear-gradient(180deg, #f8c63b 0%, #f2b31b 100%)",
          boxShadow: "none",
          "&:hover": {
            background: "linear-gradient(180deg, #f5be2f 0%, #df9f10 100%)",
            boxShadow: "none",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: "1px solid #e8e8e8",
          boxShadow: "0 2px 8px rgba(20, 20, 20, 0.04)",
        },
      },
    },
    MuiCheckbox: {
      defaultProps: {
        color: "secondary",
      },
    },
  },
});

export function Providers({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: AuthUserSummary | null;
}) {
  return (
    <AuthProvider initialUser={initialUser}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AuthProvider>
  );
}
