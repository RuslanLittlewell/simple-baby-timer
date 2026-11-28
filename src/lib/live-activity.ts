import AsyncStorage from '@react-native-async-storage/async-storage';
import { isRunningInExpoGo } from 'expo';
import * as LiveActivity from 'expo-live-activity';
import { Platform } from 'react-native';

import { ACTIVITY_ACCENT } from '@/constants/activities';
import { translate, type LanguageCode } from '@/i18n';
import {
  findEndedLiveActivityKeys,
  liveActivityKey,
  planLiveActivityReconciliation,
} from '@/lib/live-activity-lifecycle';
import {
  hasLiveActivity,
  type LiveActivitySlot,
  type LiveTrack,
} from '@/lib/live-tracks';
import { type ActivityKind } from '@/lib/notifications';

const STORAGE_KEY = 'babytimer.live-activities.v2';

// Night waking never starts a Live Activity (see hasLiveActivity); its entries only complete the maps.
const ICONS: Record<ActivityKind, string> = {
  settling: 'la-settling', sleep: 'la-sleep', feeding: 'la-feed', awake: 'la-awake',
  nightWaking: 'la-awake',
};
const TINTS: Record<ActivityKind, string> = {
  settling: ACTIVITY_ACCENT.dark.settling,
  sleep: ACTIVITY_ACCENT.dark.sleep,
  feeding: ACTIVITY_ACCENT.dark.feed,
  awake: ACTIVITY_ACCENT.dark.awake,
  nightWaking: ACTIVITY_ACCENT.dark.nightWaking,
};

export const liveActivitySupported = Platform.OS === 'ios' && !isRunningInExpoGo();
export type LiveSlot = LiveActivitySlot;

type Labels = { title: string; subtitle?: string };
export type DesiredLiveActivity = {
  ownerId: string;
  slot: LiveSlot;
  kind: ActivityKind;
  startedAt: number;
  labels: Labels;
};
type StoredLiveActivity = DesiredLiveActivity & { id: string };

let records: Record<string, StoredLiveActivity> = {};
let hydration: Promise<void> | null = null;
let operationTail: Promise<void> = Promise.resolve();

const recordKey = (ownerId: string, slot: LiveSlot) => liveActivityKey({ ownerId, slot });
const isStoredRecord = (value: unknown): value is StoredLiveActivity => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<StoredLiveActivity>;
  return typeof item.id === 'string' && typeof item.ownerId === 'string' &&
    (item.slot === 'session' || item.slot === 'feeding') &&
    ['settling', 'sleep', 'feeding', 'awake'].includes(item.kind ?? '') &&
    typeof item.startedAt === 'number' && !!item.labels && typeof item.labels.title === 'string';
};

const hydrate = async () => {
  if (!liveActivitySupported) return;
  if (!hydration) {
    hydration = AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      records = Object.fromEntries(
        parsed.filter(isStoredRecord).map((record) => [recordKey(record.ownerId, record.slot), record]),
      );
    }).catch(() => { records = {}; });
  }
  await hydration;
};
const persist = () => AsyncStorage
  .setItem(STORAGE_KEY, JSON.stringify(Object.values(records)))
  .catch(() => {});
const enqueue = (operation: () => Promise<void> | void) => {
  operationTail = operationTail.then(async () => {
    await hydrate();
    await operation();
  }).catch(() => {});
  return operationTail;
};

export const formatLiveActivityTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

// The widget extension splits the subtitle on this separator and renders the
// elapsed time natively, so it keeps ticking while the app is suspended.
const SUBTITLE_FIELD_SEPARATOR = '\u001F';
// Stored in live_activity_devices so pushes only send this encoding to builds that decode it.
export const LIVE_ACTIVITY_SUBTITLE_FORMAT = 2;
const WIDGET_LOCALES: Partial<Record<LanguageCode, string>> = { ua: 'uk' };

export function buildLiveActivityLabels(
  language: LanguageCode,
  kind: ActivityKind,
  lastFeedingAt: number | null,
): Labels {
  const lastFeeding = lastFeedingAt === null ? '—' : formatLiveActivityTime(lastFeedingAt);
  const visible = `${translate(language, 'stats.lastFeeding')}: ${lastFeeding}`;
  return {
    title: translate(language, `kind.${kind}`),
    subtitle: lastFeedingAt === null
      ? visible
      : [
        visible,
        String(lastFeedingAt),
        WIDGET_LOCALES[language] ?? language,
        translate(language, 'liveActivity.ago'),
      ].join(SUBTITLE_FIELD_SEPARATOR),
  };
}

const stateFor = (kind: ActivityKind, startedAt: number, labels: Labels): LiveActivity.LiveActivityState => ({
  title: labels.title,
  subtitle: labels.subtitle,
  progressBar: { elapsedTimer: { startDate: startedAt } },
  imageName: ICONS[kind],
  dynamicIslandImageName: ICONS[kind],
});
// updateActivity throws synchronously when iOS no longer knows the activity id.
const isNativeActivityAlive = (record: StoredLiveActivity) => {
  try {
    LiveActivity.updateActivity(record.id, stateFor(record.kind, record.startedAt, record.labels));
    return true;
  } catch {
    return false;
  }
};
const stopRecord = (key: string) => {
  const record = records[key];
  if (!record) return;
  try {
    LiveActivity.stopActivity(record.id, {
      title: record.labels.title,
      subtitle: record.labels.subtitle,
    });
  } catch {
    // A missing native activity is already stopped.
  }
  delete records[key];
};
const startRecord = (desired: DesiredLiveActivity) => {
  let id: ReturnType<typeof LiveActivity.startActivity>;
  try {
    id = LiveActivity.startActivity(stateFor(desired.kind, desired.startedAt, desired.labels), {
      timerType: 'digital',
      backgroundColor: '#000000',
      titleColor: '#FFFFFF',
      subtitleColor: '#B0B4BA',
      progressViewTint: TINTS[desired.kind],
      progressViewLabelColor: '#FFFFFF',
      deepLinkUrl: 'babytimer://',
      padding: { vertical: 14, horizontal: 16 },
      imageSize: { width: 28, height: 28 },
    });
  } catch {
    return;
  }
  if (id) records[recordKey(desired.ownerId, desired.slot)] = { ...desired, id };
};

export function updateLiveActivityLastFeeding(
  ownerId: string,
  language: LanguageCode,
  lastFeedingAt: number | null,
) {
  if (!liveActivitySupported) return;
  const subtitle = buildLiveActivityLabels(language, 'feeding', lastFeedingAt).subtitle;
  void enqueue(() => {
    let changed = false;
    for (const [key, record] of Object.entries(records)) {
      if (record.ownerId !== ownerId || record.labels.subtitle === subtitle) continue;
      const labels = { ...record.labels, subtitle };
      try {
        LiveActivity.updateActivity(record.id, stateFor(record.kind, record.startedAt, labels));
      } catch {
        continue;
      }
      records[key] = { ...record, labels };
      changed = true;
    }
    if (changed) return persist();
  });
}

export function startLiveActivity(
  slot: LiveTrack,
  kind: ActivityKind,
  startedAt: number,
  labels: Labels,
  ownerId = 'current',
) {
  if (!liveActivitySupported || !hasLiveActivity(slot)) return;
  void enqueue(() => {
    const key = recordKey(ownerId, slot);
    const current = records[key];
    if (current?.kind === kind && current.startedAt === startedAt) return;
    stopRecord(key);
    startRecord({ ownerId, slot, kind, startedAt, labels });
    return persist();
  });
}

export function stopLiveActivity(slot: LiveTrack, ownerId?: string) {
  if (!liveActivitySupported || !hasLiveActivity(slot)) return;
  void enqueue(() => {
    const keys = ownerId
      ? [recordKey(ownerId, slot)]
      : Object.keys(records).filter((key) => records[key]?.slot === slot);
    for (const key of keys) stopRecord(key);
    return persist();
  });
}

export function rememberRemoteLiveActivity(ownerId: string, slot: LiveSlot, id: string) {
  if (!liveActivitySupported) return;
  void enqueue(() => {
    const key = recordKey(ownerId, slot);
    const previous = records[key];
    if (previous && previous.id !== id) stopRecord(key);
    records[key] = previous
      ? { ...previous, id }
      : { id, ownerId, slot, kind: slot === 'feeding' ? 'feeding' : 'awake', startedAt: 0, labels: { title: '' } };
    return persist();
  });
}

export function forgetLiveActivity(id: string) {
  if (!liveActivitySupported) return;
  void enqueue(() => {
    for (const [key, record] of Object.entries(records)) {
      if (record.id === id) delete records[key];
    }
    return persist();
  });
}

export function reconcileLiveActivities(desiredList: DesiredLiveActivity[]) {
  if (!liveActivitySupported) return Promise.resolve();
  return enqueue(() => {
    for (const key of findEndedLiveActivityKeys(Object.values(records), isNativeActivityAlive)) {
      delete records[key];
    }
    const plan = planLiveActivityReconciliation(Object.values(records), desiredList);
    for (const key of plan.stopKeys) stopRecord(key);
    for (const { key, desired } of plan.adopt) records[key] = { ...desired, id: records[key].id };
    for (const target of plan.start) startRecord(target);
    for (const desired of desiredList) {
      const key = recordKey(desired.ownerId, desired.slot);
      const current = records[key];
      if (
        !current ||
        current.kind !== desired.kind ||
        current.startedAt !== desired.startedAt ||
        (current.labels.title === desired.labels.title &&
          current.labels.subtitle === desired.labels.subtitle)
      ) continue;
      try {
        LiveActivity.updateActivity(
          current.id,
          stateFor(desired.kind, desired.startedAt, desired.labels),
        );
        records[key] = { ...current, labels: desired.labels };
      } catch {
        // Reconciliation will retry when the next sync pass runs.
      }
    }
    return persist();
  });
}
