import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/supabase/auth";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "レシピショット",
  description: "レシピ画像を読み取って買い物リストを作成",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialUser = await getCurrentUser();

  return (
    <html lang="ja">
      <body className="antialiased">
        <Providers initialUser={initialUser}>{children}</Providers>
      </body>
    </html>
  );
}
