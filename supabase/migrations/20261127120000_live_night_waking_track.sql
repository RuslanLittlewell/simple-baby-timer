-- Night waking is timed on its own track, running on top of the sleep in the
-- 'session' track, so each child can have a third live timer.
-- Live Activities stay on 'session' and 'feeding' only, so
-- live_activity_instances keeps its narrower check.
alter table public.live_sessions drop constraint if exists live_sessions_track_check;
alter table public.live_sessions
  add constraint live_sessions_track_check
  check (track in ('session', 'feeding', 'nightWaking'));
