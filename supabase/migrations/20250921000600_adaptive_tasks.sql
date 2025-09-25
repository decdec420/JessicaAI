-- 20250921000600_adaptive_tasks.sql
create table if not exists public.adaptive_tasks (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references public.project_universes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  parent_task_id uuid references public.adaptive_tasks(id),
  content text not null,
  original_content text,
  adaptation_history jsonb default '[]'::jsonb,
  context text,
  success_criteria text,
  personal_meaning text,
  nd_adaptations jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  scheduled_for timestamptz,
  due_date timestamptz,
  context_tags text[] default '{}',
  mood_dependencies text[] default '{}',
  energy_dependencies text[] default '{}',
  social_dependencies text[] default '{}',
  tool_dependencies text[] default '{}',
  consciousness_level float default 0.5,
  meta_purpose text,
  learning_intention text,
  growth_opportunity text
);
create trigger trg_tasks_updated before update on public.adaptive_tasks for each row execute function public.update_updated_at();
create index if not exists idx_tasks_user on public.adaptive_tasks(user_id);
create index if not exists idx_tasks_project on public.adaptive_tasks(project_id, created_at desc);
alter table public.adaptive_tasks enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='adaptive_tasks' and policyname='me:all') then
    create policy "me:all" on public.adaptive_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
