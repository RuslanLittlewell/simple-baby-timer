import { useEffect, useMemo, useState } from 'react';

import { getSessionsInRange, type ActivitySession } from '@/lib/activity-store';
import { FEEDING_HISTORY_DAYS, forecastFeedings, type FeedingRecord } from '@/lib/feeding-forecast';

const DAY_MS = 86_400_000;

/**
 * The expected meals of the active child. `changed` is anything that is new
 * after the records change, so they are read again.
 */
export function useFeedingForecast(
  childId: string | null | undefined,
  liveFeedingStartedAt: number | undefined,
  now: number,
  changed: ActivitySession[],
) {
  const [records, setRecords] = useState<FeedingRecord[]>([]);

  useEffect(() => {
    let alive = true;
    const readAt = Date.now();
    getSessionsInRange(readAt - FEEDING_HISTORY_DAYS * DAY_MS, readAt + DAY_MS, childId).then(
      (sessions) => {
        if (alive) setRecords(sessions.filter((item) => item.kind === 'feeding'));
      },
    );
    return () => {
      alive = false;
    };
  }, [childId, changed]);

  // The plan only moves by the minute, while the screen ticks every second.
  const minute = Math.floor(now / 60_000) * 60_000;
  return useMemo(
    () =>
      forecastFeedings(
        liveFeedingStartedAt === undefined
          ? records
          : [...records, { start: liveFeedingStartedAt, end: minute }],
        Math.max(minute, liveFeedingStartedAt ?? 0),
      ),
    [records, liveFeedingStartedAt, minute],
  );
}
