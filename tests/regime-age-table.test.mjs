import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = (name) =>
  readFileSync(new URL(`../src/features/regimes/${name}`, import.meta.url), 'utf8');

/** The steps of one variant, read off the schedule data. */
function steps(age, variant) {
  const pattern = new RegExp(
    `"time": "(regime\\.${age}\\.variant\\.${variant}\\.step\\.\\d+\\.time)",\\s*"startMin": (\\w+),\\s*"endMin": (\\w+),[^}]*?"kind": "(\\w+)"`,
    'g',
  );
  return [...source('data.ts').matchAll(pattern)].map(([, key, start, end, kind]) => ({
    key,
    start: Number(start),
    end: end === 'null' ? null : Number(end),
    kind,
  }));
}

const clock = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// Wake windows in minutes that the age table allows for each rewritten schedule.
const SCHEDULES = [
  { age: 3, variant: 0, naps: 3, window: [130, 180] },
  { age: 3, variant: 1, naps: 4, window: [110, 140] },
  { age: 4, variant: 0, naps: 2, window: [180, 240] },
  { age: 4, variant: 1, naps: 3, window: [150, 200] },
  { age: 5, variant: 0, naps: 2, window: [210, 255] },
  { age: 6, variant: 0, naps: 2, window: [210, 270] },
];

test('rewritten schedules keep their wake windows within the age table', () => {
  for (const { age, variant, naps, window } of SCHEDULES) {
    const all = steps(age, variant);
    const sleeps = all.filter((step) => step.kind === 'sleep');
    assert.equal(sleeps.length, naps + 1, `${age}.${variant}`);
    let awakeFrom = 7 * 60;
    for (const sleep of sleeps) {
      const awake = sleep.start - awakeFrom;
      assert.ok(awake >= window[0] && awake <= window[1], `${sleep.key}: ${awake}`);
      awakeFrom = sleep.end;
    }
    const starts = all.map((step) => step.start);
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b), `${age}.${variant} order`);
  }
});

test('the written times match the minutes in every language', () => {
  const strings = source('data-i18n.ts');
  for (const { age, variant } of SCHEDULES) {
    for (const { key, start, end } of steps(age, variant)) {
      const written = [...strings.matchAll(new RegExp(`"${key}": "([^"]*)"`, 'g'))].map((m) => m[1]);
      const expected = end === null ? clock(start) : `${clock(start)}–${clock(end)}`;
      assert.deepEqual(written, Array(9).fill(expected), key);
    }
  }
});
