import assert from 'node:assert/strict';
import test from 'node:test';

import { forecastFeedings } from '../src/lib/feeding-forecast.ts';

const at = (day, hours, minutes = 0) => new Date(2026, 11, day, hours, minutes).getTime();
const meal = (start) => ({ start, end: start + 15 * 60_000 });
/** Every three hours by day, every five by night. */
const log = [20, 21, 22, 23, 24].flatMap((day) =>
  [6, 9, 12, 15, 18, 21].map((hour) => meal(at(day, hour))),
);

test('the next meals follow the usual interval of the day and of the night', () => {
  const forecast = forecastFeedings([...log, meal(at(25, 9))], at(25, 10));

  assert.equal(forecast[0].start, at(25, 12));
  assert.equal(forecast[1].start, at(25, 15));
  assert.equal(forecast[0].end - forecast[0].start, 15 * 60_000);
});

test('an overdue meal stays, and the next one is counted from now', () => {
  const forecast = forecastFeedings([...log, meal(at(25, 9))], at(25, 13));

  assert.equal(forecast[0].start, at(25, 12));
  assert.equal(forecast[1].start, at(25, 16));
});

test('nothing is guessed from too little or too old a record', () => {
  assert.deepEqual(forecastFeedings([meal(at(25, 6)), meal(at(25, 9))], at(25, 10)), []);
  assert.deepEqual(forecastFeedings(log, at(26, 12)), []);
  assert.deepEqual(forecastFeedings([], at(25, 10)), []);
});
