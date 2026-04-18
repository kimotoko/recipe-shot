create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.shopping_lists (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  recipe_name text not null,
  original_servings numeric null,
  target_servings numeric null,
  ingredients jsonb not null,
  favorited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shopping_lists_ingredients_is_array
    check (jsonb_typeof(ingredients) = 'array')
);

create index if not exists shopping_lists_user_id_idx
  on public.shopping_lists (user_id);

create index if not exists shopping_lists_user_id_updated_at_idx
  on public.shopping_lists (user_id, updated_at desc);

create index if not exists shopping_lists_user_id_favorited_idx
  on public.shopping_lists (user_id, favorited);

drop trigger if exists set_shopping_lists_updated_at on public.shopping_lists;

create trigger set_shopping_lists_updated_at
before update on public.shopping_lists
for each row
execute function public.set_updated_at();

alter table public.shopping_lists enable row level security;

create policy "shopping_lists_select_own"
on public.shopping_lists
for select
to authenticated
using (auth.uid() = user_id);

create policy "shopping_lists_insert_own"
on public.shopping_lists
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "shopping_lists_update_own"
on public.shopping_lists
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "shopping_lists_delete_own"
on public.shopping_lists
for delete
to authenticated
using (auth.uid() = user_id);
