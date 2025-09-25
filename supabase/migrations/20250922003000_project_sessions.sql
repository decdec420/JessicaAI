create table if not exists public.project_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.project_universes(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
create index if not exists idx_project_sessions_user on public.project_sessions(user_id, started_at desc);
alter table public.project_sessions enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='project_sessions' and policyname='me:all') then
    create policy "me:all" on public.project_sessions for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
