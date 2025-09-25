-- 20250921000900_energy_hyperfocus_breakdown.sql
create table if not exists public.energy_matcher (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  energy_level text,
  energy_type text,
  notes text,
  created_at timestamptz default now()
);
create index if not exists idx_energy_matcher_user on public.energy_matcher(user_id);
alter table public.energy_matcher enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='energy_matcher' and policyname='me:all') then
    create policy "me:all" on public.energy_matcher for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.hyperfocus_warnings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  created_at timestamptz default now()
);
create index if not exists idx_hyperfocus_user on public.hyperfocus_warnings(user_id);
alter table public.hyperfocus_warnings enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='hyperfocus_warnings' and policyname='me:all') then
    create policy "me:all" on public.hyperfocus_warnings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.task_breakdown (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  breakdown jsonb not null,
  created_at timestamptz default now()
);
create index if not exists idx_task_breakdown_user on public.task_breakdown(user_id);
alter table public.task_breakdown enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='task_breakdown' and policyname='me:all') then
    create policy "me:all" on public.task_breakdown for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
