/**
 * When the child is likely to eat next, read off the latest feedings: the
 * usual time from the start of one to the start of the next, kept apart for
 * the day and the night.
 */
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

export const FEEDING_HISTORY_DAYS = 14;
/** Records this close are one meal, such as one breast and then the other. */
const SAME_MEAL_MS = 30 * MINUTE_MS;
/** A longer break has a feeding missing from the records. */
const MAX_INTERVAL_MS = 10 * HOUR_MS;
/** With the last meal older than this, the records have stopped. */
const MAX_SILENCE_MS = 12 * HOUR_MS;
const MIN_INTERVALS = 5;
/** How long an expected meal is drawn. */
const FORECAST_DURATION_MS = 15 * MINUTE_MS;
/** How far ahead the meals are laid out. */
const HORIZON_MS = 24 * HOUR_MS;
const NIGHT_FROM_HOUR = 20;
const NIGHT_TO_HOUR = 6;

export interface FeedingRecord {
  start: number;
  end: number;
}

export interface ForecastFeeding {
  start: number;
  end: number;
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const isNight = (ms: number) => {
  const hour = new Date(ms).getHours();
  return hour >= NIGHT_FROM_HOUR || hour < NIGHT_TO_HOUR;
};

/**
 * The meals expected after the latest one. The first may already be overdue;
 * the ones after it are never in the past.
 */
export function forecastFeedings(records: FeedingRecord[], now: number): ForecastFeeding[] {
  const meals: FeedingRecord[] = [];
  const recent = records
    .filter((r) => r.start <= now && r.start >= now - FEEDING_HISTORY_DAYS * 24 * HOUR_MS)
    .sort((a, b) => a.start - b.start);
  for (const record of recent) {
    const last = meals[meals.length - 1];
    if (last && record.start - last.start < SAME_MEAL_MS) last.end = Math.max(last.end, record.end);
    else meals.push({ start: record.start, end: record.end });
  }

  const latest = meals[meals.length - 1];
  if (!latest || now - latest.start > MAX_SILENCE_MS) return [];

  const intervals = meals
    .slice(1)
    .map((meal, index) => ({ from: meals[index].start, length: meal.start - meals[index].start }))
    .filter((interval) => interval.length <= MAX_INTERVAL_MS);
  if (intervals.length < MIN_INTERVALS) return [];

  const all = median(intervals.map((i) => i.length));
  const usual = (night: boolean) => {
    const own = intervals.filter((i) => isNight(i.from) === night).map((i) => i.length);
    return own.length >= MIN_INTERVALS ? median(own) : all;
  };
  const day = usual(false);
  const night = usual(true);
  const intervalAfter = (ms: number) => (isNight(ms) ? night : day);

  const forecast: ForecastFeeding[] = [];
  let start = latest.start + intervalAfter(latest.start);
  while (start <= now + HORIZON_MS) {
    forecast.push({ start, end: start + FORECAST_DURATION_MS });
    const from = Math.max(start, now);
    start = from + intervalAfter(from);
  }
  return forecast;
}
