/**
 * The suggested day by age: wake windows, the number of naps and the day sleep
 * come from a table of age ranges. Of the child's own records only the usual
 * wake-up, the settling times and, where the table allows a choice, the number
 * of naps of the latest days are kept.
 */
import {
  chainNaps,
  LATEST_TABLE_BED_MIN,
  type PersonalRegime,
} from './personal-regime.ts';

/** Without enough records the day is laid out from this wake-up. */
const DEFAULT_WAKE_MIN = 7 * 60;

type Range = [number, number];

export interface AgeNorm {
  /** Ages in months: from `fromMonth` up to, not including, `toMonth`. */
  fromMonth: number;
  toMonth: number;
  /** The ages as the guide names them. */
  label: string;
  /** Hours of sleep and of time awake in 24 hours, and of night sleep. */
  totalSleepHours: Range;
  totalAwakeHours: Range;
  nightSleepHours: Range;
  /** Hours of day sleep altogether. */
  daySleepHours: Range;
  /** The wake window in minutes for each number of naps the age allows. */
  wakeWindows: Record<number, Range>;
}

export const AGE_NORMS: AgeNorm[] = [
  { fromMonth: 3, toMonth: 4, label: '3–4', totalSleepHours: [13, 15], totalAwakeHours: [9, 11], nightSleepHours: [9, 10], daySleepHours: [4, 5], wakeWindows: { 4: [80, 110], 5: [80, 110] } },
  { fromMonth: 4, toMonth: 5, label: '4–5', totalSleepHours: [13, 15], totalAwakeHours: [9, 11], nightSleepHours: [9, 11], daySleepHours: [3, 4.5], wakeWindows: { 4: [100, 130] } },
  { fromMonth: 5, toMonth: 6, label: '5–6', totalSleepHours: [12, 15], totalAwakeHours: [9, 12], nightSleepHours: [9, 11], daySleepHours: [3, 4], wakeWindows: { 3: [130, 180], 4: [110, 140] } },
  { fromMonth: 6, toMonth: 7, label: '6–7', totalSleepHours: [12, 14], totalAwakeHours: [10, 12], nightSleepHours: [9, 11], daySleepHours: [3, 3.5], wakeWindows: { 3: [140, 180] } },
  { fromMonth: 7, toMonth: 8, label: '7–8', totalSleepHours: [12, 14], totalAwakeHours: [10, 12], nightSleepHours: [9.5, 10.5], daySleepHours: [2.5, 3.5], wakeWindows: { 3: [150, 190] } },
  { fromMonth: 8, toMonth: 9, label: '8–9', totalSleepHours: [12, 14], totalAwakeHours: [10, 12], nightSleepHours: [10, 11], daySleepHours: [2, 3], wakeWindows: { 2: [180, 240], 3: [160, 200] } },
  { fromMonth: 9, toMonth: 10, label: '9–10', totalSleepHours: [12, 14], totalAwakeHours: [10, 12], nightSleepHours: [10, 11], daySleepHours: [2, 3], wakeWindows: { 2: [195, 240] } },
  { fromMonth: 10, toMonth: 12, label: '10–12', totalSleepHours: [12, 14], totalAwakeHours: [10, 12], nightSleepHours: [10, 11], daySleepHours: [2, 3], wakeWindows: { 2: [210, 255] } },
  { fromMonth: 12, toMonth: 16, label: '12–16', totalSleepHours: [11, 14], totalAwakeHours: [10, 13], nightSleepHours: [9.5, 11], daySleepHours: [1.5, 3], wakeWindows: { 1: [300, 390], 2: [210, 270] } },
  { fromMonth: 16, toMonth: 19, label: '16–18', totalSleepHours: [11, 14], totalAwakeHours: [10, 13], nightSleepHours: [10, 11], daySleepHours: [1.5, 3], wakeWindows: { 1: [300, 420] } },
];

export function ageNorm(ageMonths: number): AgeNorm | null {
  return (
    AGE_NORMS.find((norm) => ageMonths >= norm.fromMonth && ageMonths < norm.toMonth) ?? null
  );
}

const middle = ([from, to]: Range) => (from + to) / 2;

/**
 * The child's usual number of naps, kept within what the age allows. Without
 * records the younger half of a range has more naps and the older half fewer.
 */
function napCountFor(norm: AgeNorm, ageMonths: number, usual: number | undefined): number {
  const counts = Object.keys(norm.wakeWindows).map(Number);
  const fewest = Math.min(...counts);
  const most = Math.max(...counts);
  if (usual !== undefined) return Math.min(most, Math.max(fewest, usual));
  return ageMonths < (norm.fromMonth + norm.toMonth) / 2 ? most : fewest;
}

export function buildAgeRegime(
  norm: AgeNorm,
  ageMonths: number,
  history: PersonalRegime | null,
  now = Date.now(),
  recentNaps: number | null = null,
): PersonalRegime {
  const napCount = napCountFor(norm, ageMonths, recentNaps ?? history?.naps.length);
  const settling = {
    napSettlingMin: history?.napSettlingMin ?? null,
    bedtimeSettlingMin: history?.bedtimeSettlingMin ?? null,
  };
  const wakeMin = history?.wakeMin ?? DEFAULT_WAKE_MIN;
  const range = norm.wakeWindows[napCount];
  const napDurations = Array<number>(napCount).fill(
    (middle(norm.daySleepHours) * 60) / napCount,
  );
  const dayWith = (window: number) =>
    chainNaps(
      wakeMin,
      { wakeWindows: Array<number>(napCount + 1).fill(window), napDurations },
      1,
      settling,
    );
  const usual = dayWith(middle(range));
  return {
    computedAt: now,
    basedOnDays: history?.basedOnDays ?? 0,
    wakeMin,
    wakeWindowRange: range,
    ...(usual.bedMin > LATEST_TABLE_BED_MIN ? dayWith(range[0]) : usual),
    ...settling,
  };
}
