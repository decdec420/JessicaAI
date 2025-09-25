-- 20250922005000_decision_policies.sql
-- Create decision_policies table for user decision boundaries

create table if not exists public.decision_policies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  mode text not null check (mode in ('always_ask', 'observe', 'auto_under_threshold')),
  dollar_threshold text,
  approvals_required integer not null default 1,
  trust_count integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, category)
);

-- Indexes for performance
create index if not exists idx_decision_policies_user on public.decision_policies(user_id);
create index if not exists idx_decision_policies_category on public.decision_policies(user_id, category);

-- Update trigger
create trigger trg_decision_policies_updated
  before update on public.decision_policies
  for each row execute function public.update_updated_at();

-- Enable row level security
alter table public.decision_policies enable row level security;

-- Create RLS policy
do $$ begin
  if not exists (select 1 from pg_policies where tablename='decision_policies' and policyname='me:all') then
    create policy "me:all" on public.decision_policies
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
