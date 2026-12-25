import { useIsFocused } from 'expo-router/react-navigation';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuroraBackground } from '@/components/aurora-background';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useProPaywall } from '@/hooks/use-pro-paywall';
import { previousTabRoute } from '@/hooks/use-tab-history';
import { useTheme } from '@/hooks/use-theme';
import { ageInMonths, regimeIndexForBirthday } from '@/lib/children';
import { selectActiveChildProAccess } from '@/lib/pro-access';
import { useAppStore, useT } from '@/state/app-state';

import { AgePicker } from './components/age-picker';
import { RegimeCycle } from './components/regime-cycle';
import { RegimeNoteModal } from './components/regime-note-modal';
import { RegimeSummaryCard } from './components/regime-summary';
import { RegimeTimeline } from './components/regime-timeline';
import { SleepGuideModal } from './components/sleep-guide-modal';
import { resolveDevelopmentalGameGroups } from './developmental-games';
import { localizeRegimes } from './localize';
import { type RegimeStep } from './types';

const FALLBACK_AGE_INDEX = 2; 

export default function RegimesScreen() {
  const theme = useTheme();
  // The list runs under the tab bar, which sits above the home indicator.
  const { bottom: bottomInset } = useSafeAreaInsets();
  const language = useAppStore((state) => state.language);
  const children = useAppStore((state) => state.children);
  const activeChildId = useAppStore((state) => state.activeChildId);
  const proAccess = useAppStore(selectActiveChildProAccess);
  const regimes = useMemo(() => localizeRegimes(language), [language]);
  const focused = useIsFocused();
  const openPaywall = useProPaywall();
  const router = useRouter();

  
  
  useEffect(() => {
    if (!focused || proAccess) return;
    openPaywall((unlocked) => {
      if (!unlocked) router.navigate(previousTabRoute() ?? '/activity');
    });
  }, [focused, proAccess, openPaywall, router]);

  const birthday = children.find((c) => c.id === activeChildId)?.birthday;
  const defaultAgeIndex = birthday !== undefined
    ? regimeIndexForBirthday(birthday)
    : FALLBACK_AGE_INDEX;

  const [ageIndex, setAgeIndex] = useState(defaultAgeIndex);
  const [variantIndex, setVariantIndex] = useState(0);
  const [selectedStep, setSelectedStep] = useState<RegimeStep | null>(null);
  const [guideVisible, setGuideVisible] = useState(false);
  const t = useT();

  
  useEffect(() => {
    setAgeIndex(defaultAgeIndex);
    setVariantIndex(0);
  }, [defaultAgeIndex]);

  const regime = regimes[ageIndex];
  const variant = regime.variants[Math.min(variantIndex, regime.variants.length - 1)];

  const selectAge = (index: number) => {
    setAgeIndex(index);
    setVariantIndex(0);
  };

  
  
  if (!proAccess) {
    return (
      <ThemedView gradient style={styles.container}>
        <AuroraBackground />
      </ThemedView>
    );
  }

  return (
    <ThemedView gradient style={styles.container}>
      <AuroraBackground />
      <SafeAreaView
        style={[
          styles.safe,
          Platform.OS === 'ios' && Platform.isPad && styles.ipadTopTabsInset,
        ]}
        edges={['top', 'left', 'right']}>
        <AgePicker
          labels={regimes.map((r) => r.age)}
          selectedIndex={ageIndex}
          onSelect={selectAge}
        />

        <Pressable
          accessibilityRole="button"
          onPress={() => setGuideVisible(true)}
          style={({ pressed }) => [styles.guideButton, pressed && styles.pressed]}>
          <ThemedView type="backgroundElement" style={styles.guideButtonFill}>
            <ThemedText type="smallBold">{t('regimes.guide.title')}</ThemedText>
          </ThemedView>
        </Pressable>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottomInset + BottomTabInset + Spacing.five },
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>
            {regime.summary && <RegimeSummaryCard summary={regime.summary} />}

            {regime.variants.length > 1 && (
              <View style={styles.variantRow}>
                {regime.variants.map((v, i) => {
                  const selected = i === variantIndex;
                  return (
                    <Pressable key={v.name} style={styles.variantItem} onPress={() => setVariantIndex(i)}>
                      <ThemedView
                        type={selected ? 'backgroundSelected' : 'backgroundElement'}
                        style={[styles.variantChip, selected && { borderColor: theme.text }]}>
                        <ThemedText
                          type={selected ? 'smallBold' : 'small'}
                          themeColor={selected ? 'text' : 'textSecondary'}
                          numberOfLines={1}>
                          {v.name}
                        </ThemedText>
                      </ThemedView>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {regime.timed ? (
              <RegimeTimeline
                variant={variant}
                developmentalGameGroups={resolveDevelopmentalGameGroups(
                  variant.developmentalGameGroups,
                  regime.developmentalGameGroups,
                )}
                developmentalGamesGuidance={regime.developmentalGamesGuidance}
                onSelect={setSelectedStep}
              />
            ) : (
              <RegimeCycle variant={variant} onSelect={setSelectedStep} />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <RegimeNoteModal step={selectedStep} onClose={() => setSelectedStep(null)} />
      <SleepGuideModal
        visible={guideVisible}
        ageMonths={birthday === undefined ? null : ageInMonths(birthday)}
        onClose={() => setGuideVisible(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  guideButton: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.two,
  },
  guideButtonFill: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: 14,
  },
  pressed: {
    opacity: 0.5,
  },
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safe: {
    flex: 1,
    alignSelf: 'stretch',
  },
  ipadTopTabsInset: {
    paddingTop: 52,
  },
  scroll: {
    flex: 1,
    alignSelf: 'stretch',
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  variantRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  variantItem: {
    flex: 1,
  },
  variantChip: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
});
