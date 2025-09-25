-- 20250921000300_nd_brain_profiles.sql
create table if not exists public.nd_brain_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb default '{}'::jsonb,
  communication_dna jsonb default '{}'::jsonb,
  working_style jsonb default '{}'::jsonb,
  energy_profile jsonb default '{}'::jsonb,
  evolution_count int default 0,
  last_cognitive_update timestamptz default now(),
  confidence_score float default 0.1,
  data_richness_score float default 0.0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger trg_brain_profiles_updated
  before update on public.nd_brain_profiles
  for each row execute function public.update_updated_at();

alter table public.nd_brain_profiles enable row level security;
do $$
begin
  if not exists (select 1 from pg_policies where tablename='nd_brain_profiles' and policyname='me:all') then
    create policy "me:all" on public.nd_brain_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.auth_users_extended (user_id, email_verified)
    values (new.id, coalesce(new.email_confirmed_at is not null, false))
    on conflict (user_id) do nothing;

  insert into public.nd_brain_profiles (user_id)
    values (new.id)
    on conflict (user_id) do nothing;

  return new;
end$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
