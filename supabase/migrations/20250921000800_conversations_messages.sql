-- 20250921000800_conversations_messages.sql
-- Conversations + Messages + last_message metadata + triggers + RLS

-- 1) Conversations table (create if missing)
create table if not exists public.conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz default now(),
  ended_at timestamptz,
  message_count int default 0,
  last_message_at timestamptz,               -- auto-bumped by trigger
  voice_minutes float default 0.0,
  cognitive_context jsonb default '{}'::jsonb,
  emotional_journey jsonb default '{}'::jsonb,
  productivity_data jsonb default '{}'::jsonb,
  pattern_contributions jsonb default '{}'::jsonb,
  jessica_performance jsonb default '{}'::jsonb,
  conversation_intelligence jsonb default '{}'::jsonb,
  metrics jsonb default '{}'::jsonb,
  meta_insights jsonb default '{}'::jsonb,
  summary text,
  key_takeaways text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  is_significant boolean default false,
  needs_review boolean default false,
  user_favorited boolean default false
);

-- Ensure column exists if table pre-dated this migration
alter table public.conversations
  add column if not exists last_message_at timestamptz;

-- keep updated_at fresh
drop trigger if exists trg_conversations_updated on public.conversations;
create trigger trg_conversations_updated
  before update on public.conversations
  for each row execute function public.update_updated_at();

-- 2) Helpful view (drop first to avoid column rename conflicts)
drop view if exists public.conversations_with_duration;
create view public.conversations_with_duration as
select
  c.*,
  extract(epoch from (coalesce(c.ended_at, now()) - c.started_at)) / 60.0 as duration_minutes
from public.conversations c;

-- 3) Indexes & RLS
create index if not exists idx_conv_user    on public.conversations(user_id);
create index if not exists idx_conv_started on public.conversations(user_id, started_at desc);

alter table public.conversations enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='conversations' and policyname='me:all') then
    create policy "me:all" on public.conversations
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- 4) Messages table
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index if not exists idx_messages_conv on public.messages(conversation_id, created_at);

alter table public.messages enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='messages' and policyname='me:all') then
    create policy "me:all" on public.messages
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- 5) Auto-bump message_count + last_message_at on each new message
create or replace function public.bump_conversation_meta()
returns trigger language plpgsql as $$
begin
  update public.conversations
     set message_count   = coalesce(message_count, 0) + 1,
         last_message_at = now()
   where id = new.conversation_id;
  return new;
end$$;

drop trigger if exists trg_bump_conversation_meta on public.messages;
create trigger trg_bump_conversation_meta
after insert on public.messages
for each row execute function public.bump_conversation_meta();

-- 6) Make PostgREST see changes immediately (safe no-op otherwise)
select pg_notify('pgrst', 'reload schema');
