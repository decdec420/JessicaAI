-- 20250921000100_init.sql
-- Fresh init: extensions, enums, utility functions

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;
create extension if not exists vector;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'subscription_tier') then
    create type subscription_tier as enum ('free','pro','builder','team');
  end if;
  if not exists (select 1 from pg_type where typname = 'nd_type') then
    create type nd_type as enum ('adhd','autism','audhd','dyslexia','dyspraxia','dyscalculia','bipolar','ptsd','cptsd','tbi','other','exploring');
  end if;
end$$;

create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end$$;
