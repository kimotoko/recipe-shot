## レシピショット

レシピ画像を読み取って買い物リストを作成する Next.js App Router アプリです。

## 環境変数

`.env.local` に以下を設定してください。

```bash
OPENAI_API_KEY=
USE_REAL_VISION=false
BASIC_AUTH_USER=
BASIC_AUTH_PASS=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Supabase セットアップ

1. Supabase プロジェクトを作成する
2. Authentication で Email 認証を有効にする
3. `supabase/migrations/20260312000100_create_shopping_lists.sql` を SQL Editor か Supabase CLI で適用する
4. Authentication の URL 設定に `http://localhost:3000/auth/confirm` と本番 URL の `/auth/confirm` を追加する
5. `.env.local` に URL と anon key を設定する

## 開発

```bash
npm install
npm run dev
```
