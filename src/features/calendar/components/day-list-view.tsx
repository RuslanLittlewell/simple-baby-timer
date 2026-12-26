import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useActivityColors } from '@/hooks/use-activity-colors';
import { useTheme } from '@/hooks/use-theme';
import { type ActivitySession, type SessionKind } from '@/lib/activity-store';

import { KIND_META } from '../constants';
import { buildDayList, type DayListItem, type DayListLive } from '../day-list';
import { fmtTime, formatDuration, type Translate } from '../helpers';
import { proDetailsLabels } from '../pro-details';
import { clockDurationMs } from './timeline-blocks/helpers';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** Records that happen at a moment rather than last. */
const MOMENTS: SessionKind[] = ['feeding', 'poop', 'diaper'];

interface DayListViewProps {
  sessions: ActivitySession[];
  live: DayListLive[];
  dayStartMs: number;
  now: number;
  onEdit: (entry: ActivitySession) => void;
  t: Translate;
}

interface ListCardProps {
  kind: SessionKind;
  icon: IconName;
  title: string;
  subtitle?: string;
  time: string;
  hasNotes?: boolean;
  onPress?: () => void;
}

interface ListDividerProps {
  icon: IconName;
  label: string;
  color: string;
  onPress?: () => void;
}

function ListCard({ kind, icon, title, subtitle, time, hasNotes, onPress }: ListCardProps) {
  const theme = useTheme();
  const { accent } = useActivityColors();
  const color = accent[KIND_META[kind].gradKey];

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <MaterialCommunityIcons name={icon} size={26} color={color} />
      <View style={styles.cardText}>
        <ThemedText type="smallBold" numberOfLines={1}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {hasNotes && (
        <MaterialCommunityIcons name="note-text-outline" size={16} color={theme.textSecondary} />
      )}
      <ThemedText type="small">{time}</ThemedText>
    </Pressable>
  );
}

function ListDivider({ icon, label, color, onPress }: ListDividerProps) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.divider, pressed && styles.pressed]}>
      <MaterialCommunityIcons name={icon} size={18} color={color} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function DayListView({ sessions, live, dayStartMs, now, onEdit, t }: DayListViewProps) {
  const { accent } = useActivityColors();
  const duration = (start: number, end: number) =>
    formatDuration(clockDurationMs(start, end), t('unit.hours'), t('unit.minutes'));

  const renderItem = (item: DayListItem<ActivitySession>) => {
    switch (item.type) {
      case 'wake':
        return (
          <ListCard
            key={item.key}
            kind="awake"
            icon="weather-sunset-up"
            title={t('calendar.wakeUp')}
            time={fmtTime(item.at)}
            onPress={() => onEdit(item.session)}
          />
        );
      case 'nightTotal':
        return (
          <ListDivider
            key={item.key}
            icon={KIND_META.sleep.icon}
            color={accent.sleep}
            label={`${t('calendar.nightSleep')} · ${duration(item.start, item.end)}`}
          />
        );
      case 'awake': {
        const { session } = item;
        return (
          <ListDivider
            key={item.key}
            icon={KIND_META.awake.icon}
            color={accent.awake}
            label={`${t('kind.awake')} · ${duration(item.start, item.end ?? now)}`}
            onPress={session ? () => onEdit(session) : undefined}
          />
        );
      }
      case 'live': {
        const kind = item.kind as SessionKind;
        return (
          <ListCard
            key={item.key}
            kind={kind}
            icon={KIND_META[kind].icon}
            title={t(`kind.${kind}`)}
            subtitle={duration(item.at, now)}
            time={`${fmtTime(item.at)}–${t('calendar.now')}`}
          />
        );
      }
      case 'record': {
        const { session } = item;
        const moment = MOMENTS.includes(session.kind);
        const details = session.proDetails ? proDetailsLabels(session.proDetails, t) : [];
        const hasVolume =
          session.proDetails?.type === 'feeding' &&
          session.proDetails.mode === 'bottle' &&
          Boolean(session.proDetails.volumeMl);
        const subtitle = [
          ...(moment ? [] : [duration(session.start, session.end)]),
          ...(session.milkMl && !hasVolume ? [`${session.milkMl} ${t('unit.ml')}`] : []),
          ...details,
        ].join(' · ');
        const title = item.nap
          ? t('calendar.dayNap', { number: item.nap })
          : item.night
            ? t('calendar.nightSleep')
            : (session.kind === 'custom' && session.title?.trim()) || t(`kind.${session.kind}`);
        return (
          <ListCard
            key={item.key}
            kind={session.kind}
            icon={KIND_META[session.kind].icon}
            title={title}
            subtitle={subtitle}
            time={
              moment
                ? fmtTime(session.start)
                : `${fmtTime(session.start)}–${fmtTime(session.end)}`
            }
            hasNotes={Boolean(session.notes?.trim())}
            onPress={() => onEdit(session)}
          />
        );
      }
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      {buildDayList(sessions, live, dayStartMs, now).map(renderItem)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.six,
    gap: Spacing.two,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 64,
    paddingVertical: Spacing.two,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.three,
    borderRadius: 14,
    overflow: 'hidden',
  },
  stripe: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 5,
  },
  cardText: {
    flex: 1,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.5,
  },
});
