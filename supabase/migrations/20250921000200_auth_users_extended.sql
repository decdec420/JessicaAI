-- 20250921000200_auth_users_extended.sql
create table if not exists public.auth_users_extended (
  user_id uuid primary key references auth.users(id) on delete cascade,
  subscription_tier subscription_tier default 'free',
  subscription_started_at timestamptz default now(),
  subscription_ends_at timestamptz,
  lifetime_value numeric(10,2) default 0.00,
  nd_type nd_type default 'exploring',
  diagnosis_status text default 'self-identified',
  years_since_diagnosis int,
  primary_challenges text[],
  superpowers text[],
  timezone text default 'UTC',
  country_code text,
  preferred_language text default 'en',
  preferred_time_format text default '12h',
  week_starts_on int default 0,
  interface_preferences jsonb default '{}'::jsonb,
  communication_preferences jsonb default '{}'::jsonb,
  onboarding_data jsonb default '{}'::jsonb,
  usage_patterns jsonb default '{}'::jsonb,
  achievements jsonb default '{}'::jsonb,
  privacy_settings jsonb default '{}'::jsonb,
  support_data    jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  last_active_at timestamptz default now(),
  onboarding_completed_at timestamptz,
  is_active boolean default true,
  email_verified boolean default false,
  phone_verified boolean default false,
  two_factor_enabled boolean default false,
  is_beta_tester boolean default false,
  is_community_champion boolean default false,
  has_referred_users boolean default false
);

create trigger trg_auth_users_extended_updated
  before update on public.auth_users_extended
  for each row execute function public.update_updated_at();

create index if not exists idx_users_ext_subscription on public.auth_users_extended(subscription_tier, subscription_ends_at);
create index if not exists idx_users_ext_active on public.auth_users_extended(is_active, last_active_at desc);

alter table public.auth_users_extended enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where tablename='auth_users_extended' and policyname='me:select') then
    create policy "me:select" on public.auth_users_extended for select using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where tablename='auth_users_extended' and policyname='me:update') then
    create policy "me:update" on public.auth_users_extended for update using (auth.uid() = user_id);
  end if;
end $$;
