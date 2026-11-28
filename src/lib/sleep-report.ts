/**
 * A week of sleep at a glance: how long the child slept by day and by night,
 * when the day usually began, how long falling asleep usually took, and how
 * that time differed between settling methods.
 *
 * Nights and naps are found the same way as for the personal schedule, so the
 * two never disagree about which sleep was the night.
 */
import type { ProDetails } from './activity-store.ts';
import { findNight, sleepBlocks, type Night, type SleepBlock } from './personal-regime.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

/** A settling this long is a timer left running by mistake, not a hard evening. */
const MAX_SETTLING_MS = 3 * HOUR_MS;

export type SettlingMethod = Extract<ProDetails, { type: 'settling' }>['methods'][number];

export interface SleepReportSession {
  kind: string;
  start: number;
  end: number;
  proDetails?: ProDetails;
}

export interface SettlingMethodStat {
  method: SettlingMethod;
  /** Median length of the settlings where this method was used. */
  typicalMs: number;
  count: number;
}

export interface SleepReport {
  /** Average naps per day, over the days with a known wake-up and bedtime. */
  daySleepMs: number | null;
  /** Average sleep per night, over the nights that began in the week. */
  nightSleepMs: number | null;
  /** Median wake-up, in minutes after local midnight. */
  wakeUpMinute: number | null;
  /** Median length of all settlings in the week. */
  settlingMs: number | null;
  settlingCount: number;
  /** Most used first. A settling with several methods counts for each of them. */
  methods: SettlingMethodStat[];
}

const localDay = (dayMs: number, offset: number) => {
  const date = new Date(dayMs);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset).getTime();
};

const minuteOfDay = (ms: number) => {
  const date = new Date(ms);
  return date.getHours() * 60 + date.getMinutes();
};

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const average = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

const sleptMs = (blocks: SleepBlock[], from: number, to: number) =>
  blocks.slice(from, to + 1).reduce((sum, block) => sum + (block.end - block.start), 0);

/**
 * `sessions` should reach a day past both ends of the week, so the night
 * before it and the last night of it can be found whole.
 */
export function buildSleepReport(
  sessions: SleepReportSession[],
  weekStartMs: number,
  days = 7,
): SleepReport {
  const weekStart = localDay(weekStartMs, 0);
  const weekEnd = localDay(weekStart, days);
  const blocks = sleepBlocks(sessions);

  // nights[i + 1] is the night beginning on the evening of day i; nights[0] is the one before the week.
  const nights: (Night | null)[] = [];
  for (let day = -1; day < days; day++) nights.push(findNight(blocks, localDay(weekStart, day)));

  const nightSleeps: number[] = [];
  const wakeUps: number[] = [];
  const daySleeps: number[] = [];
  for (let day = 0; day < days; day++) {
    const morning = nights[day];
    const evening = nights[day + 1];
    if (evening) nightSleeps.push(sleptMs(blocks, evening.first, evening.last));
    if (morning) wakeUps.push(minuteOfDay(morning.wake));
    // Naps count only for a day whose wake-up and bedtime are both known.
    if (morning && evening && evening.first > morning.last) {
      daySleeps.push(sleptMs(blocks, morning.last + 1, evening.first - 1));
    }
  }

  const settlings = sessions.filter(
    (session) =>
      session.kind === 'settling' &&
      session.start >= weekStart &&
      session.start < weekEnd &&
      session.end > session.start &&
      session.end - session.start < MAX_SETTLING_MS,
  );
  const byMethod = new Map<SettlingMethod, number[]>();
  for (const settling of settlings) {
    if (settling.proDetails?.type !== 'settling') continue;
    for (const method of new Set(settling.proDetails.methods)) {
      const durations = byMethod.get(method) ?? [];
      durations.push(settling.end - settling.start);
      byMethod.set(method, durations);
    }
  }
  const methods = [...byMethod.entries()]
    .map(([method, durations]) => ({
      method,
      typicalMs: median(durations) ?? 0,
      count: durations.length,
    }))
    .sort((a, b) => b.count - a.count || a.typicalMs - b.typicalMs);

  return {
    daySleepMs: average(daySleeps),
    nightSleepMs: average(nightSleeps),
    wakeUpMinute: median(wakeUps),
    settlingMs: median(settlings.map((settling) => settling.end - settling.start)),
    settlingCount: settlings.length,
    methods,
  };
}

/** True when the week holds nothing the report could show. */
export const isEmptySleepReport = (report: SleepReport) =>
  report.daySleepMs === null &&
  report.nightSleepMs === null &&
  report.wakeUpMinute === null &&
  report.settlingCount === 0;
