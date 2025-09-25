-- Add missing columns to nd_patterns table to match expected schema
alter table public.nd_patterns 
  add column if not exists pattern_type text,
  add column if not exists confidence double precision default 0.5;

-- Update existing records to have pattern_type based on pattern_category
update public.nd_patterns 
set pattern_type = pattern_category 
where pattern_type is null;

-- Make pattern_type not null after populating
alter table public.nd_patterns 
  alter column pattern_type set not null;

-- guarantee a unique row per (user_id, pattern_type)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'uq_nd_patterns_user_type'
      and conrelid = 'public.nd_patterns'::regclass
  ) then
    alter table public.nd_patterns
    add constraint uq_nd_patterns_user_type unique (user_id, pattern_type);
  end if;
end $$;

-- upsert function: write best hour/day summary into nd_patterns
create or replace function public.upsert_energy_cycle_pattern(
  p_user_id uuid,
  p_window text,
  p_best_hour int,
  p_best_hour_avg double precision,
  p_best_dow int,
  p_best_dow_avg double precision,
  p_samples int,
  p_confidence double precision
) returns uuid
language sql
as $$
  insert into public.nd_patterns (user_id, pattern_type, confidence, pattern_signature)
  values (
    p_user_id,
    'energy_cycle',
    p_confidence,
    jsonb_build_object(
      'window', p_window,
      'best_hour', p_best_hour,
      'best_hour_avg', p_best_hour_avg,
      'best_dow', p_best_dow,
      'best_dow_avg', p_best_dow_avg,
      'samples', p_samples
    )
  )
  on conflict (user_id, pattern_type)
  do update set
    confidence = excluded.confidence,
    pattern_signature = excluded.pattern_signature
  returning id;
$$;

grant execute on function public.upsert_energy_cycle_pattern(
  uuid, text, int, double precision, int, double precision, int, double precision
) to anon, authenticated, service_role;
