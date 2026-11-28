import { type TranslateParams } from "@/i18n";
import { type ActivitySession, type SessionKind } from "@/lib/activity-store";
import { type Session } from "@/state/app-state";

import { Spacing } from "@/constants/theme";

import { GUTTER, LANES, SCREEN_WIDTH } from "./constants";

export type Translate = (key: string, params?: TranslateParams) => string;

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const fmtTime = (ts: number) => {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const fmtDayMonth = (ts: number) => {
  const d = new Date(ts);
  return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}`;
};

/** Both ends with their dates, collapsing the second date when the span stays within one day. */
export const fmtDateTimeRange = (start: number, end: number) =>
  isSameDay(new Date(start), new Date(end))
    ? `${fmtDayMonth(start)} ${fmtTime(start)}–${fmtTime(end)}`
    : `${fmtDayMonth(start)} ${fmtTime(start)} – ${fmtDayMonth(end)} ${fmtTime(end)}`;

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const startOfDayMs = (ts: number) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

export const startOfWeek = (date: Date) => {
  const dow = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - dow);
};

export const shiftDayMs = (dayMs: number, delta: number) => {
  const d = new Date(dayMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta).getTime();
};

export const combineDayTime = (
  dayMs: number,
  time: { hours: number; minutes: number },
) => {
  const d = new Date(dayMs);
  return new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    time.hours,
    time.minutes,
  ).getTime();
};

export const formatDuration = (
  milliseconds: number,
  hoursUnit: string,
  minutesUnit: string,
) => {
  const totalMinutes = Math.max(0, Math.round(milliseconds / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} ${minutesUnit}`;
  if (!minutes) return `${hours} ${hoursUnit}`;
  return `${hours} ${hoursUnit} ${minutes} ${minutesUnit}`;
};

export const parseTime = (value: string) => {
  if (!/^\d{2}:\d{2}$/.test(value)) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
};

/** A custom event's title, or nothing when only whitespace was typed. */
export const normalizeEventTitle = (input: string) => input.trim() || undefined;

export const isEvent = (kind: SessionKind) =>
  kind === "poop" || kind === "diaper" || kind === "nightWaking";

const TRACK_WIDTH = SCREEN_WIDTH - GUTTER - Spacing.two;
const trackLeft = (share: number) => GUTTER + TRACK_WIDTH * (1 - share);

export const laneLeft = (kind: SessionKind) =>
  kind === "nightWaking"
    ? trackLeft(0.7)
    : kind === "poop"
    ? trackLeft(0.29095)
    : kind === "diaper"
      ? trackLeft(0.2)
      : LANES[kind] <= 0
        ? GUTTER
        : trackLeft(0.5);

export function buildMonthCells(
  year: number,
  month: number,
): (number | null)[] {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export interface DayStats {
  sleepMs: number;
  lastSleepAt: number | null;
  awakeMs: number;
  settlingMs: number;
  milkMl: number;
  feedingCount: number;
  lastFeedingAt: number | null;
  poopCount: number;
  lastPoopAt: number | null;
  diaperCount: number;
  lastDiaperAt: number | null;
  nightWakingCount: number;
  /** Total length of the night wakings counted in nightWakingCount. */
  nightWakingMs: number;
}

export function computeDayStats(
  sessions: ActivitySession[],
  liveSession: Session,
  now: number,
  dayStartMs: number,
  dayEndMs: number,
  liveFeedingStartedAt?: number,
  latestAcrossDays = false,
): DayStats {
  const durationInDay = (start: number, end: number) =>
    Math.max(0, Math.min(end, dayEndMs) - Math.max(start, dayStartMs));
  const completedSleepMs = sessions
    .filter((item) => item.kind === "sleep")
    .reduce((sum, item) => sum + durationInDay(item.start, item.end), 0);
  const completedAwakeMs = sessions
    .filter((item) => item.kind === "awake")
    .reduce((sum, item) => sum + durationInDay(item.start, item.end), 0);
  const completedSettlingMs = sessions
    .filter((item) => item.kind === "settling")
    .reduce((sum, item) => sum + durationInDay(item.start, item.end), 0);
  const liveMainMs = liveSession
    ? durationInDay(liveSession.startedAt, now)
    : 0;
  const feedingSessions = sessions.filter(
    (item) =>
      item.kind === "feeding" &&
      item.start >= dayStartMs &&
      item.start < dayEndMs,
  );
  const feedingStarts = (latestAcrossDays
    ? sessions.filter((item) => item.kind === "feeding")
    : feedingSessions
  ).map((item) => item.start);
  const nightWakings = sessions.filter(
    (item) =>
      item.kind === "nightWaking" &&
      item.start >= dayStartMs &&
      item.start < dayEndMs,
  );
  if (
    liveFeedingStartedAt !== undefined &&
    (latestAcrossDays ||
      (liveFeedingStartedAt >= dayStartMs && liveFeedingStartedAt < dayEndMs))
  ) {
    feedingStarts.push(liveFeedingStartedAt);
  }
  return {
    sleepMs:
      completedSleepMs + (liveSession?.kind === "sleep" ? liveMainMs : 0),
    lastSleepAt:
      sessions
        .filter((item) =>
          latestAcrossDays
            ? item.kind === "sleep"
            : item.kind === "sleep" &&
              item.end >= dayStartMs &&
              item.end < dayEndMs,
        )
        .map((item) => item.end)
        .reduce((max, end) => Math.max(max, end), 0) || null,
    awakeMs:
      completedAwakeMs + (liveSession?.kind === "awake" ? liveMainMs : 0),
    settlingMs:
      completedSettlingMs + (liveSession?.kind === "settling" ? liveMainMs : 0),
    milkMl: feedingSessions.reduce((sum, item) => sum + (item.milkMl ?? 0), 0),
    feedingCount: feedingSessions.length,
    lastFeedingAt: feedingStarts.length ? Math.max(...feedingStarts) : null,
    poopCount: sessions.filter(
      (item) =>
        item.kind === "poop" &&
        item.start >= dayStartMs &&
        item.start < dayEndMs,
    ).length,
    lastPoopAt:
      sessions
        .filter((item) =>
          latestAcrossDays
            ? item.kind === "poop"
            : item.kind === "poop" &&
              item.start >= dayStartMs &&
              item.start < dayEndMs,
        )
        .map((item) => item.start)
        .reduce((max, start) => Math.max(max, start), 0) || null,
    diaperCount: sessions.filter(
      (item) =>
        item.kind === "diaper" &&
        item.start >= dayStartMs &&
        item.start < dayEndMs,
    ).length,
    lastDiaperAt:
      sessions
        .filter((item) =>
          latestAcrossDays
            ? item.kind === "diaper"
            : item.kind === "diaper" &&
              item.start >= dayStartMs &&
              item.start < dayEndMs,
        )
        .map((item) => item.start)
        .reduce((max, start) => Math.max(max, start), 0) || null,
    nightWakingCount: nightWakings.length,
    // A waking across midnight belongs whole to the day it started, like its count.
    nightWakingMs: nightWakings.reduce(
      (sum, item) => sum + Math.max(0, item.end - item.start),
      0,
    ),
  };
}
