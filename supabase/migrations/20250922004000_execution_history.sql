-- 20250922004000_execution_history.sql
-- Create execution_history table for tracking user interactions and energy states

create table if not exists public.execution_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  input_text text,
  detected_energy_state text,
  output_generated jsonb,
  user_satisfaction_score double precision,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists idx_execution_history_user on public.execution_history(user_id);
create index if not exists idx_execution_history_created on public.execution_history(user_id, created_at desc);
create index if not exists idx_execution_history_energy on public.execution_history(user_id, detected_energy_state);

-- Enable row level security
alter table public.execution_history enable row level security;

-- Create RLS policy
do $$ begin
  if not exists (select 1 from pg_policies where tablename='execution_history' and policyname='me:all') then
    create policy "me:all" on public.execution_history
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
