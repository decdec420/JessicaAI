create table if not exists public.jessica_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text default 'Jessica',
  style jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.jessica_profiles enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename='jessica_profiles' and policyname='me:all') then
    create policy "me:all" on public.jessica_profiles
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
