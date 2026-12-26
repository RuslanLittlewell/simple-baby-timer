/**
 * The compact view of a day: its records newest first, with the night that
 * ended that morning folded into a wake-up row and the time awake drawn as
 * lines between the cards.
 */
import { findNight, sleepBlocks } from '../../lib/personal-regime.ts';

/** A sleep starting this late counts as the night while it cannot be told yet. */
const NIGHT_FROM_HOUR = 19;

export interface DayListSession {
  id: string;
  kind: string;
  start: number;
  end: number;
}

export interface DayListLive {
  kind: string;
  start: number;
}

export type DayListItem<S extends DayListSession> =
  | { type: 'record'; key: string; at: number; session: S; nap: number | null; night: boolean }
  | { type: 'live'; key: string; at: number; kind: string }
  | { type: 'wake'; key: string; at: number; session: S }
  | { type: 'nightTotal'; key: string; at: number; start: number; end: number }
  | { type: 'awake'; key: string; at: number; start: number; end: number | null; session: S | null };

export function buildDayList<S extends DayListSession>(
  /** The shown day and its neighbours, so the night around it can be found. */
  sessions: S[],
  live: DayListLive[],
  dayStartMs: number,
  now: number,
): DayListItem<S>[] {
  const day = new Date(dayStartMs);
  const dayEndMs = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime();
  const yesterday = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1).getTime();
  const blocks = sleepBlocks(sessions);
  const lastNight = findNight(blocks, yesterday);
  const tonight = findNight(blocks, dayStartMs);
  const within = (session: S, night: { bed: number; wake: number } | null) =>
    night !== null && session.start >= night.bed && session.end <= night.wake;

  const items: DayListItem<S>[] = [];
  const nightSleeps = sessions.filter((s) => s.kind === 'sleep' && within(s, lastNight));
  const lastSegment = [...nightSleeps].sort((a, b) => a.end - b.end).at(-1);
  if (lastNight && lastSegment && lastNight.wake >= dayStartMs && lastNight.wake < dayEndMs) {
    items.push(
      { type: 'wake', key: 'wake', at: lastNight.wake, session: lastSegment },
      {
        type: 'nightTotal',
        key: 'night-total',
        at: lastNight.wake - 1,
        start: lastNight.bed,
        end: lastNight.wake,
      },
    );
  }

  let naps = 0;
  for (const session of [...sessions].sort((a, b) => a.start - b.start)) {
    if (session.start < dayStartMs || session.start >= dayEndMs) continue;
    if (session.kind === 'awake') {
      // Placed where it ended, under the sleep that followed it.
      items.push({
        type: 'awake',
        key: session.id,
        at: session.end - 1,
        start: session.start,
        end: session.end,
        session,
      });
      continue;
    }
    const sleep = session.kind === 'sleep';
    if (sleep && within(session, lastNight)) continue;
    const night =
      sleep && (within(session, tonight) || new Date(session.start).getHours() >= NIGHT_FROM_HOUR);
    items.push({
      type: 'record',
      key: session.id,
      at: session.start,
      session,
      nap: sleep && !night ? ++naps : null,
      night,
    });
  }

  for (const item of live) {
    if (item.start >= dayEndMs || now <= dayStartMs) continue;
    const at = Math.min(now, dayEndMs);
    items.push(
      item.kind === 'awake'
        ? { type: 'awake', key: 'live-awake', at, start: item.start, end: null, session: null }
        : { type: 'live', key: `live-${item.kind}`, at: item.start, kind: item.kind },
    );
  }

  return items.sort((a, b) => b.at - a.at);
}
