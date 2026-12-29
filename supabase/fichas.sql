-- Fichas de ejercicios. Ejecutar una vez en Supabase > SQL Editor.
create table if not exists public.exercise_cards (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key text not null,
  name text not null,
  card jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Permiso para que la app (usuarios con sesión) pueda usar la tabla.
grant select, insert, update, delete on public.exercise_cards to authenticated;

alter table public.exercise_cards enable row level security;

drop policy if exists "cada usuario sus fichas" on public.exercise_cards;
create policy "cada usuario sus fichas" on public.exercise_cards
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
