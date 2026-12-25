import assert from 'node:assert/strict';
import test from 'node:test';

import { buildDayList } from '../src/features/calendar/day-list.ts';

const at = (day, hours, minutes = 0) => new Date(2026, 11, day, hours, minutes).getTime();
const record = (id, kind, start, end = start) => ({ id, kind, start, end });
const summary = (items) => items.map((item) => [item.type, item.key]);

test('the night folds into a wake-up and the day reads newest first', () => {
  const sessions = [
    record('night', 'sleep', at(24, 21, 58), at(25, 8, 4)),
    record('feed-night', 'feeding', at(25, 1, 3)),
    record('feed', 'feeding', at(25, 8, 19)),
    record('awake', 'awake', at(25, 8, 4), at(25, 10, 22)),
    record('nap', 'sleep', at(25, 10, 22), at(25, 11, 52)),
  ];
  const items = buildDayList(sessions, [{ kind: 'awake', start: at(25, 11, 52) }], at(25, 0), at(25, 13));

  assert.deepEqual(summary(items), [
    ['awake', 'live-awake'],
    ['record', 'nap'],
    ['awake', 'awake'],
    ['record', 'feed'],
    ['wake', 'wake'],
    ['nightTotal', 'night-total'],
    ['record', 'feed-night'],
  ]);
  assert.equal(items[1].nap, 1);
});

test('an evening sleep is the night, not another nap', () => {
  const items = buildDayList(
    [record('bed', 'sleep', at(25, 20), at(25, 23))],
    [],
    at(25, 0),
    at(25, 23, 30),
  );

  assert.equal(items[0].night, true);
  assert.equal(items[0].nap, null);
});
