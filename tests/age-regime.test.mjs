import assert from 'node:assert/strict';
import test from 'node:test';

import { AGE_NORMS, ageNorm, buildAgeRegime } from '../src/lib/age-regime.ts';
import { recentNapCount } from '../src/lib/personal-regime.ts';
import { planRegimeDay } from '../src/lib/personal-regime-adjustment.ts';

test('the table covers three to eighteen months without holes', () => {
  assert.equal(ageNorm(2.9), null);
  assert.equal(ageNorm(19), null);
  AGE_NORMS.slice(1).forEach((norm, index) => {
    assert.equal(norm.fromMonth, AGE_NORMS[index].toMonth);
  });
});

test('without records the day follows the table from a 07:00 wake-up', () => {
  const regime = buildAgeRegime(ageNorm(9.5), 9.5, null, 0);

  assert.equal(regime.wakeMin, 7 * 60);
  assert.equal(regime.basedOnDays, 0);
  assert.equal(regime.naps.length, 2);
  // 3:15-4:00 awake: the middle still has the night starting before 20:30.
  assert.equal(regime.naps[0].startMin, 10 * 60 + 40);
  assert.equal(regime.naps[0].endMin - regime.naps[0].startMin, 75);
  assert.equal(regime.napSettlingMin, null);
});

test('records set the wake-up and pick the number of naps the age allows', () => {
  const history = {
    computedAt: 0,
    basedOnDays: 10,
    wakeMin: 6 * 60,
    bedMin: 20 * 60,
    naps: [{ startMin: 600, endMin: 660 }],
    napSettlingMin: 15,
    bedtimeSettlingMin: 20,
  };
  const regime = buildAgeRegime(ageNorm(8.2), 8.2, history, 0);

  assert.equal(regime.wakeMin, 6 * 60);
  // One nap is below what 8-9 months allows, so two.
  assert.equal(regime.naps.length, 2);
  assert.equal(regime.napSettlingMin, 15);
});

test('replanning the day keeps every wake window within the table', () => {
  const regime = buildAgeRegime(ageNorm(5.5), 5.5, null, 0);
  const [shortest, longest] = regime.wakeWindowRange;

  for (let awakeSinceMin = 6 * 60; awakeSinceMin <= 16 * 60; awakeSinceMin += 30) {
    const { naps, tonight } = planRegimeDay(regime, {
      dayKey: '2026-12-25',
      awakeSinceMin,
      napsTaken: 1,
      asleepSinceMin: null,
    });
    let from = awakeSinceMin;
    for (const sleep of [...naps, tonight]) {
      const window = sleep.startMin - from;
      assert.ok(window >= shortest && window <= longest, `${window} after ${awakeSinceMin}`);
      from = sleep.endMin;
    }
  }
});

/** Nights 20:00-07:00 with the given number of half-hour naps in each day. */
function sleepLog(napsPerDay) {
  const at = (day, hour) => new Date(2026, 11, day, hour).getTime();
  const sleep = (start, end) => ({ kind: 'sleep', start, end });
  const first = 25 - napsPerDay.length;
  return [
    sleep(at(first - 1, 20), at(first, 7)),
    ...napsPerDay.flatMap((count, index) => [
      ...Array.from({ length: count }, (_, nap) =>
        sleep(at(first + index, 9 + nap * 3), at(first + index, 9 + nap * 3) + 30 * 60_000),
      ),
      sleep(at(first + index, 20), at(first + index + 1, 7)),
    ]),
  ];
}

test('the number of naps is read off the latest days', () => {
  const now = new Date(2026, 11, 25, 12).getTime();

  assert.equal(recentNapCount(sleepLog([4, 3, 3, 3]), now), 3);
  assert.equal(recentNapCount(sleepLog([4, 4, 3]), now), 4);
  // Too few days to tell.
  assert.equal(recentNapCount(sleepLog([3, 3]), now), null);
  assert.equal(recentNapCount([], now), null);
});

test('at 5-6 months three and four naps get their own wake windows', () => {
  const three = buildAgeRegime(ageNorm(5.5), 5.5, null, 0, 3);
  const four = buildAgeRegime(ageNorm(5.5), 5.5, null, 0, 4);

  assert.equal(three.naps.length, 3);
  assert.deepEqual(three.wakeWindowRange, [130, 180]);
  assert.equal(four.naps.length, 4);
  assert.deepEqual(four.wakeWindowRange, [110, 140]);
});

test('a night later than 20:30 moves the day to the shortest wake window', () => {
  const late = buildAgeRegime(ageNorm(11), 11, null, 0);
  assert.deepEqual(late.naps.map((nap) => nap.startMin), [10 * 60 + 30, 15 * 60 + 15]);
  assert.equal(late.bedMin, 20 * 60);

  // Three naps at 5-6 months would end after 20:30 with the middle window.
  const three = buildAgeRegime(ageNorm(5.5), 5.5, null, 0, 3);
  assert.equal(three.naps[0].startMin, 7 * 60 + 130);
  assert.equal(three.bedMin, 19 * 60 + 10);

  // A late morning nap replans the rest of the day with the shortest windows too.
  const { naps, tonight } = planRegimeDay(late, {
    dayKey: '2026-12-25',
    awakeSinceMin: 13 * 60,
    napsTaken: 1,
    asleepSinceMin: null,
  });
  assert.equal(naps[0].startMin, 16 * 60 + 30);
  assert.equal(tonight.startMin - naps[0].endMin, 210);
});
