-- ===========================================================
-- ThamaVet — estrutura do banco (rode no SQL Editor do Supabase)
-- Cada conta (clínica) guarda os próprios dados num único registro.
-- ===========================================================

create table if not exists public.app_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Segurança por linha: cada usuário só acessa o próprio registro.
alter table public.app_data enable row level security;

create policy "ler o proprio registro"     on public.app_data
  for select using (auth.uid() = user_id);

create policy "inserir o proprio registro" on public.app_data
  for insert with check (auth.uid() = user_id);

create policy "atualizar o proprio registro" on public.app_data
  for update using (auth.uid() = user_id);
