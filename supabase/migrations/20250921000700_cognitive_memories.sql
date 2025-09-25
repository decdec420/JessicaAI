-- cognitive_memories (personal long-term facts/preferences/goals/projects)
create table if not exists public.cognitive_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- Optional relationships (assumes these tables already exist in earlier migrations)
  project_id uuid references public.project_universes(id) on delete set null,
  task_id uuid references public.adaptive_tasks(id) on delete set null,
  pattern_id uuid references public.nd_patterns(id) on delete set null,

  memory_type text not null,         -- 'fact' | 'preference' | 'goal' | 'project' | ...
  content text not null,             -- canonical text
  raw_data jsonb,
  processed_data jsonb,
  cognitive_tags jsonb default '{}'::jsonb,
  connections jsonb default '{}'::jsonb,
  context jsonb default '{}'::jsonb,
  richness_data jsonb default '{}'::jsonb,

  created_at timestamptz default now(),
  accessed_count int default 0,
  last_accessed timestamptz,

  memory_strength double precision default 1.0,
  decay_rate double precision default 0.01,
  consolidation_score double precision default 0.0,
  user_reflection text,
  jessica_interpretation text,
  memory_quality text default 'good',
  memory_completeness double precision default 0.5,
  memory_accuracy double precision default 0.8,
  memory_relevance double precision default 0.5,
  sharing_comfort double precision default 0.5,
  privacy_level text default 'private',

  embedding vector(1536),            -- pgvector (e.g., text-embedding-3-large)
  importance_score real not null default 0.5,
  importance_weight real generated always as (least(greatest(importance_score, 0.0), 1.0)) stored
);

-- Indexes
create index if not exists idx_memories_user_type on public.cognitive_memories(user_id, memory_type);
create index if not exists idx_memories_recent on public.cognitive_memories(user_id, created_at desc);
create index if not exists idx_memories_project on public.cognitive_memories(project_id, created_at desc);
create index if not exists idx_memories_importance on public.cognitive_memories(user_id, importance_weight desc, created_at desc);
create index if not exists cm_embedding_hnsw_cos on public.cognitive_memories using hnsw (embedding vector_cosine_ops);

-- RLS
alter table public.cognitive_memories enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='cognitive_memories' and policyname='me:all') then
    create policy "me:all" on public.cognitive_memories for all
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
