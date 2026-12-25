import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AGE_NORMS, type AgeNorm } from '@/lib/age-regime';
import { useAppStore, useT } from '@/state/app-state';

interface SleepGuideModalProps {
  visible: boolean;
  /** The child's age, whose card is marked. */
  ageMonths: number | null;
  onClose: () => void;
}

interface GuideRowProps {
  label: string;
  value: string;
}

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

function GuideRow({ label, value }: GuideRowProps) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.rowLabel}>
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.rowValue}>
        {value}
      </ThemedText>
    </View>
  );
}

export function SleepGuideModal({ visible, ageMonths, onClose }: SleepGuideModalProps) {
  const theme = useTheme();
  const language = useAppStore((state) => state.language);
  const t = useT();

  const number = (value: number) =>
    language === 'en' ? String(value) : String(value).replace('.', ',');
  const hours = ([from, to]: [number, number]) =>
    `${number(from)}–${number(to)} ${t('unit.hours')}`;

  const napCounts = (norm: AgeNorm) => Object.keys(norm.wakeWindows).map(Number);
  const napsLabel = (norm: AgeNorm) => {
    const counts = napCounts(norm);
    return counts.length > 1 ? `${counts[0]}–${counts[counts.length - 1]}` : String(counts[0]);
  };
  /** One line per number of naps, unless the window is the same for all of them. */
  const windowsLabel = (norm: AgeNorm) => {
    const rows = napCounts(norm)
      .sort((a, b) => b - a)
      .map((count) => {
        const [from, to] = norm.wakeWindows[count];
        return { count, range: `${clock(from)}–${clock(to)}` };
      });
    if (rows.every((row) => row.range === rows[0].range)) return rows[0].range;
    return rows
      .map((row) => `${row.range} · ${t('regimes.guide.napsShort', { number: row.count })}`)
      .join('\n');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <ThemedView style={[styles.screen, Platform.OS === 'android' && styles.androidTop]}>
        <View style={styles.header}>
          <ThemedText type="smallBold" style={styles.title}>
            {t('regimes.guide.title')}
          </ThemedText>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
            <ThemedText type="smallBold">{t('regimes.guide.close')}</ThemedText>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ThemedText type="small" themeColor="textSecondary">
            {t('regimes.guide.intro')}
          </ThemedText>
          {AGE_NORMS.map((norm) => {
            const current =
              ageMonths !== null && ageMonths >= norm.fromMonth && ageMonths < norm.toMonth;
            return (
              <ThemedView
                key={norm.fromMonth}
                type="backgroundElement"
                style={[styles.card, current && { borderColor: theme.text }]}>
                <ThemedText type="smallBold">
                  {t('regimes.guide.months', { range: norm.label })}
                </ThemedText>
                <GuideRow label={t('regimes.guide.totalSleep')} value={hours(norm.totalSleepHours)} />
                <GuideRow label={t('regimes.guide.totalAwake')} value={hours(norm.totalAwakeHours)} />
                <GuideRow label={t('regimes.guide.daySleep')} value={hours(norm.daySleepHours)} />
                <GuideRow label={t('regimes.guide.nightSleep')} value={hours(norm.nightSleepHours)} />
                <GuideRow label={t('regimes.guide.naps')} value={napsLabel(norm)} />
                <GuideRow label={t('regimes.guide.wakeWindow')} value={windowsLabel(norm)} />
              </ThemedView>
            );
          })}
          <ThemedText type="small" themeColor="textSecondary">
            {t('regimes.guide.note')}
          </ThemedText>
        </ScrollView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  androidTop: {
    paddingTop: Spacing.five,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  title: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.two,
  },
  card: {
    padding: Spacing.three,
    gap: Spacing.one,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  rowLabel: {
    flex: 1,
  },
  rowValue: {
    textAlign: 'right',
  },
});
