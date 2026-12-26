-- Esquema inicial para Supabase. Ejecutar en SQL Editor.
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  movement_pattern text,
  muscle_group text,
  equipment text,
  level text default 'Todos',
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  workout_date date not null,
  title text not null,
  duration_minutes integer not null default 60,
  notes text,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

create table if not exists public.workout_items (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  section text not null,
  position integer not null default 0,
  sets text,
  reps text,
  load text,
  duration text,
  notes text,
  exercise_name_snapshot text not null
);

alter table public.exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_items enable row level security;

-- Política de administrador autenticado. En el MVP de un solo usuario,
-- se limita el acceso a sesiones autenticadas; restringir aún más por UID
-- después de crear la cuenta administradora.
create policy "admin can manage exercises" on public.exercises
for all to authenticated using (true) with check (true);
create policy "admin can manage workouts" on public.workouts
for all to authenticated using (true) with check (true);
create policy "admin can manage workout items" on public.workout_items
for all to authenticated using (true) with check (true);

create index if not exists idx_workouts_date on public.workouts(workout_date desc);
create index if not exists idx_workout_items_exercise on public.workout_items(exercise_id);
create index if not exists idx_workout_items_workout on public.workout_items(workout_id);
