-- 20250921000500_nd_patterns.sql
create table if not exists public.nd_patterns (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  pattern_category text not null,
  pattern_subcategory text,
  pattern_name text not null,
  pattern_signature jsonb not null,
  intelligence jsonb default '{}'::jsonb,
  first_detected timestamptz default now(),
  last_observed timestamptz default now(),
  user_confirmed boolean default false,
  impact_score float default 0.5,
  visibility_level text default 'emerging',
  intervention_readiness text default 'observation',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create trigger trg_patterns_updated before update on public.nd_patterns for each row execute function public.update_updated_at();
create index if not exists idx_patterns_user on public.nd_patterns(user_id);
create index if not exists idx_patterns_category on public.nd_patterns(user_id, pattern_category);
create index if not exists idx_patterns_impact on public.nd_patterns(user_id, impact_score desc);
alter table public.nd_patterns enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='nd_patterns' and policyname='me:all') then
    create policy "me:all" on public.nd_patterns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
