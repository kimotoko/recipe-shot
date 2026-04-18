"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthChangeEvent } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import type { AuthUserSummary } from "@/types/auth";

type AuthContextValue = {
  isConfigured: boolean;
  isLoading: boolean;
  isMutating: boolean;
  user: AuthUserSummary | null;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const getUserSummary = async (): Promise<AuthUserSummary | null> => {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? null,
  };
};

export function AuthProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: AuthUserSummary | null;
}) {
  const router = useRouter();
  const isConfigured = hasSupabaseEnv();
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    if (!isConfigured) {
      return;
    }

    const supabase = createSupabaseBrowserClient();

    void getUserSummary()
      .then((nextUser) => {
        setUser(nextUser);
      })
      .finally(() => {
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        router.refresh();
        return;
      }

      const nextUser = await getUserSummary();
      setUser(nextUser);
      router.refresh();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured, router]);

  const signOut = async () => {
    if (!isConfigured) {
      return;
    }

    setIsMutating(true);

    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setUser(null);
      router.push("/");
      router.refresh();
    } finally {
      setIsMutating(false);
    }
  };

  const deleteAccount = async () => {
    if (!isConfigured) {
      return;
    }

    const confirmed = window.confirm(
      "退会すると保存済みの買い物リストも削除されます。続けますか？",
    );
    if (!confirmed) {
      return;
    }

    setIsMutating(true);

    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : "退会に失敗しました。";
        window.alert(message);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setUser(null);
      router.push("/");
      router.refresh();
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ isConfigured, isLoading, isMutating, user, signOut, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextValue => {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return value;
};
