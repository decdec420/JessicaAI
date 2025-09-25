-- 20250922006000_user_patterns.sql  
-- Create user_patterns table for pattern recognition

create table if not exists public.user_patterns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pattern_type text not null,
  pattern_data jsonb not null default '{}'::jsonb,
  confidence_score double precision not null default 0.5,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes for performance
create index if not exists idx_user_patterns_user on public.user_patterns(user_id);
create index if not exists idx_user_patterns_type on public.user_patterns(user_id, pattern_type);
create index if not exists idx_user_patterns_confidence on public.user_patterns(user_id, confidence_score desc);

-- Update trigger
create trigger trg_user_patterns_updated
  before update on public.user_patterns
  for each row execute function public.update_updated_at();

-- Enable row level security
alter table public.user_patterns enable row level security;

-- Create RLS policy
do $$ begin
  if not exists (select 1 from pg_policies where tablename='user_patterns' and policyname='me:all') then
    create policy "me:all" on public.user_patterns
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
