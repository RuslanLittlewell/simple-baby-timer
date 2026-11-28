// A type-only import, so tests can load this module without the app's path aliases.
import type { ActivityKind } from '@/lib/notifications';

/**
 * A child runs at most one timer per track at a time: the main timeline
 * (settling, sleep, awake), feeding, and a night waking on top of sleep.
 */
export const LIVE_TRACKS = ['session', 'feeding', 'nightWaking'] as const;

export type LiveTrack = (typeof LIVE_TRACKS)[number];

/**
 * Tracks mirrored to a Live Activity. A night waking is short and runs while
 * the sleep activity is already on the Lock Screen, so it gets none.
 */
export type LiveActivitySlot = Exclude<LiveTrack, 'nightWaking'>;

export const hasLiveActivity = (track: LiveTrack): track is LiveActivitySlot =>
  track !== 'nightWaking';

export const isLiveTrack = (value: unknown): value is LiveTrack =>
  LIVE_TRACKS.includes(value as LiveTrack);

export const trackOf = (kind: ActivityKind): LiveTrack =>
  kind === 'feeding' ? 'feeding' : kind === 'nightWaking' ? 'nightWaking' : 'session';
