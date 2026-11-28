import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useActivityColors } from '@/hooks/use-activity-colors';
import { useTheme } from '@/hooks/use-theme';
import { isEmptySleepReport, type SleepReport } from '@/lib/sleep-report';
import { sleepReportFileName, sleepReportHtml } from '@/lib/sleep-report-html';
import { useAppStore, useT } from '@/state/app-state';

import { formatDuration, pad2 } from '../../helpers';
import { shareSleepReportPdf } from './share-sleep-report';

interface SleepReportSectionProps {
  /** Null while the week is loading. */
  report: SleepReport | null;
  weekStartMs: number;
  /** The week as the period navigation shows it, e.g. "16–22 Nov". */
  period: string;
  childName?: string;
}

const formatMinuteOfDay = (minute: number) => {
  const rounded = Math.round(minute);
  return `${pad2(Math.floor(rounded / 60) % 24)}:${pad2(rounded % 60)}`;
};

const formatDate = (ms: number) => {
  const date = new Date(ms);
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}`;
};

/** The app's own language codes, as a page's `lang` attribute expects them. */
const HTML_LANGUAGE: Partial<Record<string, string>> = { ua: 'uk' };

export function SleepReportSection({
  report,
  weekStartMs,
  period,
  childName,
}: SleepReportSectionProps) {
  const theme = useTheme();
  const t = useT();
  const language = useAppStore((state) => state.language);
  const { accent } = useActivityColors();
  const [exporting, setExporting] = useState(false);
  const duration = (ms: number | null) =>
    ms === null ? '—' : formatDuration(ms, t('unit.hours'), t('unit.minutes'));

  if (!report) return null;

  const empty = isEmptySleepReport(report);
  const summary = [
    {
      key: 'day',
      icon: 'weather-sunny' as const,
      color: accent.sleep,
      label: t('report.daySleep'),
      value: duration(report.daySleepMs),
    },
    {
      key: 'night',
      icon: 'moon-waning-crescent' as const,
      color: accent.sleep,
      label: t('regimes.nightSleep'),
      value: duration(report.nightSleepMs),
    },
    {
      key: 'wakeUp',
      icon: 'alarm' as const,
      color: accent.awake,
      label: t('regimes.wakeUp'),
      value: report.wakeUpMinute === null ? '—' : formatMinuteOfDay(report.wakeUpMinute),
    },
    {
      key: 'settling',
      icon: 'sleep' as const,
      color: accent.settling,
      label: t('kind.settling'),
      value: duration(report.settlingMs),
    },
  ];
  const methods = report.methods.map((item) => ({
    key: item.method,
    label: t(`pro.${item.method}`),
    typical: duration(item.typicalMs),
    count: item.count,
  }));

  const download = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const html = sleepReportHtml({
        language: HTML_LANGUAGE[language] ?? language,
        title: t('report.title'),
        childName,
        period,
        summary: summary.map(({ label, value }) => ({ label, value })),
        summaryHint: t('report.summaryHint'),
        methodsTitle: t('report.byMethod'),
        methodHeaders: [t('report.method'), t('report.usually'), t('report.records')],
        methods,
        noMethods: t('report.noMethods'),
        footer: `Dozumi · ${formatDate(Date.now())}`,
      });
      await shareSleepReportPdf(html, sleepReportFileName(weekStartMs));
    } catch {
      Alert.alert(t('report.downloadError'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <ThemedText type="smallBold" accessibilityRole="header" style={styles.title}>
          {t('report.title')}
        </ThemedText>
        {!empty && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('report.download')}
            accessibilityState={{ busy: exporting, disabled: exporting }}
            disabled={exporting}
            onPress={() => void download()}
            hitSlop={8}
            style={({ pressed }) => [styles.download, pressed && styles.pressed]}>
            {exporting ? (
              <ActivityIndicator size="small" color={theme.textSecondary} />
            ) : (
              <MaterialCommunityIcons name="tray-arrow-down" size={18} color={theme.text} />
            )}
            <ThemedText type="smallBold">{t('report.download')}</ThemedText>
          </Pressable>
        )}
      </View>

      {empty ? (
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small" themeColor="textSecondary">
            {t('report.empty')}
          </ThemedText>
        </View>
      ) : (
        <>
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            {summary.map((item) => (
              <View
                key={item.key}
                style={styles.row}
                accessible
                accessibilityLabel={`${item.label}: ${item.value}`}>
                <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
                <ThemedText type="smallBold" style={styles.label}>
                  {item.label}
                </ThemedText>
                <ThemedText type="smallBold">{item.value}</ThemedText>
              </View>
            ))}
            <ThemedText type="small" themeColor="textSecondary">
              {t('report.summaryHint')}
            </ThemedText>
          </View>

          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="smallBold" accessibilityRole="header">
              {t('report.byMethod')}
            </ThemedText>
            {methods.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('report.noMethods')}
              </ThemedText>
            ) : (
              <>
                <View style={styles.row} importantForAccessibility="no-hide-descendants">
                  <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
                    {t('report.method')}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.typical}>
                    {t('report.usually')}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.count}>
                    {t('report.records')}
                  </ThemedText>
                </View>
                {methods.map((item) => (
                  <View
                    key={item.key}
                    style={styles.row}
                    accessible
                    accessibilityLabel={`${item.label}: ${item.typical}, ${t('report.records')}: ${item.count}`}>
                    <ThemedText type="smallBold" style={styles.label} numberOfLines={1}>
                      {item.label}
                    </ThemedText>
                    <ThemedText type="smallBold" style={styles.typical}>
                      {item.typical}
                    </ThemedText>
                    <ThemedText type="smallBold" themeColor="textSecondary" style={styles.count}>
                      {item.count}
                    </ThemedText>
                  </View>
                ))}
              </>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: { flex: 1 },
  download: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    minHeight: 32,
  },
  pressed: { opacity: 0.6 },
  card: {
    gap: Spacing.two,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  row: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  label: { flex: 1 },
  typical: { minWidth: 72, textAlign: 'right' },
  count: { minWidth: 56, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
