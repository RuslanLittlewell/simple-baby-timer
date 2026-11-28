import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildTimeRange } from '../src/features/calendar/components/add-activity-modal/helpers.ts';
import {
  buildEditedRange,
  editorKindFlags,
} from '../src/features/calendar/components/entry-editor/helpers.ts';
import {
  hasLiveActivity,
  isLiveTrack,
  LIVE_TRACKS,
  trackOf,
} from '../src/lib/live-tracks.ts';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

test('night waking runs on its own track, beside sleep and feeding', () => {
  assert.deepEqual([...LIVE_TRACKS], ['session', 'feeding', 'nightWaking']);
  assert.equal(trackOf('nightWaking'), 'nightWaking');
  assert.equal(trackOf('feeding'), 'feeding');
  for (const kind of ['settling', 'sleep', 'awake']) assert.equal(trackOf(kind), 'session');
  assert.equal(isLiveTrack('nightWaking'), true);
  assert.equal(isLiveTrack('bogus'), false);
});

test('night waking never gets a Live Activity, locally or by push', () => {
  assert.equal(hasLiveActivity('nightWaking'), false);
  assert.equal(hasLiveActivity('session'), true);
  assert.equal(hasLiveActivity('feeding'), true);

  const liveActivity = read('../src/lib/live-activity.ts');
  assert.match(liveActivity, /if \(!liveActivitySupported \|\| !hasLiveActivity\(slot\)\) return;\n  void enqueue\(\(\) => \{\n    const key = recordKey\(ownerId, slot\);/);
  assert.match(liveActivity, /export function stopLiveActivity\(slot: LiveTrack, ownerId\?: string\) \{\n  if \(!liveActivitySupported \|\| !hasLiveActivity\(slot\)\) return;/);

  const sync = read('../src/lib/sync.ts');
  assert.match(sync, /if \(!hasLiveActivity\(track\)\) return;\n  dispatchLiveActivityPush\('start'/);
  assert.match(sync, /if \(hasLiveActivity\(track\)\) \{\n    dispatchLiveActivityPush\('end'/);

  const useSync = read('../src/hooks/use-sync.ts');
  assert.match(useSync, /const slot = row\.track;\n    if \(!hasLiveActivity\(slot\)\) continue;/);
});

test('a running night waking is read back from live_sessions', () => {
  const sync = read('../src/lib/sync.ts');
  assert.match(sync, /const LIVE_KINDS: readonly ActivityKind\[\] = \['settling', 'sleep', 'awake', 'feeding', 'nightWaking'\];/);
  assert.match(sync, /LIVE_KINDS\.includes\(row\.kind as ActivityKind\) && isLiveTrack\(row\.track\)/);

  const migration = read('../supabase/migrations/20261127120000_live_night_waking_track.sql');
  const schema = read('../supabase/schema.sql');
  for (const sql of [migration, schema]) {
    assert.match(sql, /check \(track in \('session', 'feeding', 'nightWaking'\)\)/);
  }
});

test('the activity screen times night waking instead of logging a fixed event', () => {
  const screen = read('../src/features/activity/activity-screen/activity-screen.tsx');
  assert.match(screen, /if \(nightWaking\) await stopActivity\("nightWaking"\);/);
  assert.match(screen, /else if \(remoteNightWaking\) await stopRemoteActivity\("nightWaking"\);/);
  assert.match(screen, /else await startActivity\("nightWaking"\);/);

  const store = read('../src/lib/activity-store.ts');
  assert.match(store, /export type EventKind = 'poop' \| 'diaper';/);
  assert.doesNotMatch(store, /NIGHT_WAKING_DURATION_MS/);
});

test('editing a night waking keeps the end that was timed', () => {
  const flags = editorKindFlags('nightWaking');
  assert.equal(flags.editingEvent, false);
  assert.equal(flags.editingDay, true);

  // 23:50 to 00:20 the next day: a waking across midnight keeps its real length.
  const day = new Date(2026, 10, 26).getTime();
  const nextDay = new Date(2026, 10, 27).getTime();
  const result = buildEditedRange({
    kind: 'nightWaking',
    originalStart: new Date(2026, 10, 26, 23, 50).getTime(),
    startInput: '23:50',
    endInput: '00:20',
    startDayMs: day,
    endDayMs: nextDay,
    eventDurationMs: 0,
  });
  assert.equal(result.error, null);
  assert.equal(result.range.end - result.range.start, 30 * 60_000);
});

test('a night waking can be added by hand with its own start and end', () => {
  const constants = read('../src/features/calendar/constants.ts');
  assert.match(constants, /MANUAL_KINDS: SessionKind\[\] = \[\n  'settling',\n  'sleep',\n  'nightWaking',/);

  // The form fixes the length only for one-tap events, so the end typed in is kept.
  const form = read('../src/features/calendar/components/add-activity-modal/use-add-activity-form.ts');
  assert.match(form, /const eventKind = isEventKind\(props\.kind\);/);
  const store = read('../src/lib/activity-store.ts');
  assert.match(store, /isEventKind = \(kind: string\): kind is EventKind =>\n  kind === 'poop' \|\| kind === 'diaper';/);

  const day = new Date(2026, 10, 26).getTime();
  const nextDay = new Date(2026, 10, 27).getTime();
  const result = buildTimeRange({
    startInput: '23:40',
    endInput: '00:05',
    startDayMs: day,
    endDayMs: nextDay,
    eventKind: false,
    eventDurationMs: 0,
  });
  assert.equal(result.error, null);
  assert.equal(result.range.end - result.range.start, 25 * 60_000);

  // It has no Premium parameters, and without Premium it opens the paywall first.
  const modal = read('../src/features/calendar/components/add-activity-modal/add-activity-modal.tsx');
  assert.match(modal, /props\.kind === 'settling' \|\| props\.kind === 'sleep' \|\| props\.kind === 'feeding'/);
  const screen = read('../src/features/calendar/calendar-screen.tsx');
  assert.match(screen, /if \(kind === 'nightWaking' && !proAccess\) \{\n      openPaywall\(/);
});

test('day statistics report night waking as count and total time', () => {
  const helpers = read('../src/features/calendar/helpers.ts');
  assert.match(helpers, /nightWakingCount: nightWakings\.length,/);
  assert.match(helpers, /nightWakingMs: nightWakings\.reduce\(/);

  const modal = read('../src/features/calendar/components/stats-modal/stats-modal.tsx');
  assert.match(modal, /const nightWakingSummary = `\$\{dayStats\?\.nightWakingCount \?\? 0\} \/ \$\{formatDuration\(/);
  assert.match(modal, /<ThemedText type="smallBold">\{nightWakingSummary\}<\/ThemedText>/);

  const statsHelpers = read('../src/features/calendar/components/stats-modal/helpers.ts');
  assert.match(statsHelpers, /const sessions = liveNightWaking\n    \? \[/);
});
