-- 20250921000400_project_universes.sql
create table if not exists public.project_universes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  description text,
  inception_transcript text,
  inception_emotion text,
  inception_context jsonb default '{}'::jsonb,
  birth_date timestamptz default now(),
  origin_story text,
  lifecycle_stage text default 'embryo',
  stage_history jsonb default '[]'::jsonb,
  primary_category text,
  tags text[] default '{}',
  complexity_rating int default 3,
  time_commitment_type text default 'moderate',
  collaboration_level text default 'solo',
  project_personality jsonb default '{}'::jsonb,
  jessica_insights jsonb default '{}'::jsonb,
  execution_data jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  last_worked_on timestamptz,
  completion_percentage float default 0.0,
  user_defined_done boolean default false,
  estimated_completion_date timestamptz,
  actual_completion_date timestamptz
);
create trigger trg_projects_updated before update on public.project_universes for each row execute function public.update_updated_at();
create index if not exists idx_projects_user on public.project_universes(user_id);
create index if not exists idx_projects_stage on public.project_universes(user_id, lifecycle_stage);
alter table public.project_universes enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='project_universes' and policyname='me:all') then
    create policy "me:all" on public.project_universes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
