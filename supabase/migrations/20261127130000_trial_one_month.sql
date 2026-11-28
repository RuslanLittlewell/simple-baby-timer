-- The account trial lasts one calendar month instead of 14 days.
-- Only trials started from now on are affected; running ones keep their end date.
create or replace function public.start_trial()
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  ends_at timestamptz := now() + interval '1 month';
  updated timestamptz;
begin
  insert into profiles (id, trial_ends_at)
  values (auth.uid(), ends_at)
  on conflict (id) do update
    set trial_ends_at = ends_at,
        updated_at = now()
    where profiles.trial_ends_at is null
  returning profiles.trial_ends_at into updated;
  if updated is null then
    raise exception 'trial already used';
  end if;
  return updated;
end $$;
