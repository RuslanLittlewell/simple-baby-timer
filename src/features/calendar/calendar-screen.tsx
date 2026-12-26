import { SymbolView } from 'expo-symbols';
import { useFocusEffect, useNavigation } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalendarViewIcon } from '@/components/icons/calendar-view-icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useProPaywall } from '@/hooks/use-pro-paywall';
import { useTheme } from '@/hooks/use-theme';
import { getSessionsInRange, type ActivitySession, type SessionKind } from '@/lib/activity-store';
import { selectActiveChildProAccess } from '@/lib/pro-access';
import { loadChildHistoryRange, syncChildHistory } from '@/lib/sync';
import { useCalendarViewStore } from '@/state/calendar-view-state';
import { useAppStore, useT } from '@/state/app-state';
import { usePersonalRegimeStore } from '@/state/personal-regime-state';

import { EntryEditor } from './components/entry-editor';
import { AddActivityModal } from './components/add-activity-modal';
import { ManualAddMenu, ManualAddToggleIcon } from './components/manual-add-menu';
import { MonthView } from './components/month-view';
import { RegimeGhostBlocks } from './components/regime-ghost-blocks';
import { RegimeGhostToggle } from './components/regime-ghost-toggle';
import { StatsModal } from './components/stats-modal/stats-modal';
import {
  FeedingGaps,
  LiveBlocks,
  TimelineBlocks,
  type LiveBlock,
} from './components/timeline-blocks';
import { DayListView } from './components/day-list-view';
import { FeedingGhostBlocks } from './components/feeding-ghost-blocks';
import { TimelineGrid } from './components/timeline-grid';
import { WeekView } from './components/week-view';
import { ZoomBadge } from './components/zoom-badge';
import { GUTTER, NOW_COLOR, SCROLL_BOTTOM_PAD, TIMELINE_Z_INDEX } from './constants';
import { isSameDay, pad2, shiftDayMs, startOfWeek } from './helpers';
import { timelineFocusTargetY } from './timeline-focus';
import { useFeedingForecast } from './use-feeding-forecast';
import { usePinchZoom } from './use-pinch-zoom';

async function loadDaySessions(day: Date, childId?: string | null) {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const dayEnd = shiftDayMs(dayStart, 1);
  const nearby = await getSessionsInRange(shiftDayMs(dayStart, -1), shiftDayMs(dayStart, 2), childId);
  return {
    sessions: nearby.filter((item) => item.start < dayEnd && item.end > dayStart),
    nearby,
  };
}

export default function CalendarScreen() {
  const theme = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const timelineReady = useRef(false);
  const pendingFocusAt = useRef<number | null>(null);
  const [focusRequestVersion, setFocusRequestVersion] = useState(0);

  const [today, setToday] = useState(() => new Date());
  const todayRef = useRef(today);
  const [overlay, setOverlay] = useState<'none' | 'week' | 'month'>('none');
  const [shownDay, setShownDay] = useState<Date>(today);
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeek(today));
  const [monthCursor, setMonthCursor] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const dataVersion = useAppStore((state) => state.dataVersion);
  const activeChildId = useAppStore((state) => state.activeChildId);
  const children = useAppStore((state) => state.children);
  const session = useAppStore((state) => state.session);
  const feeding = useAppStore((state) => state.feeding);
  const nightWaking = useAppStore((state) => state.nightWaking);
  const remoteLive = useAppStore((state) => state.remoteLive);
  const proAccess = useAppStore(selectActiveChildProAccess);
  const activeChild = children.find((child) => child.id === activeChildId);
  const addManualActivity = useAppStore((state) => state.addManualActivity);
  const bumpDataVersion = useAppStore((state) => state.bumpDataVersion);
  const t = useT();
  const openPaywall = useProPaywall();
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  // The shown day and its neighbours, so what crosses midnight is measured in full.
  const [nearby, setNearby] = useState<ActivitySession[]>([]);
  const nearbyFeedings = useMemo(() => nearby.filter((item) => item.kind === 'feeding'), [nearby]);
  const compact = useCalendarViewStore((state) => state.compact);
  const toggleView = useCalendarViewStore((state) => state.toggle);
  const [statsVisible, setStatsVisible] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<ActivitySession | null>(null);
  const [manualMenuOpen, setManualMenuOpen] = useState(false);
  const [addingActivity, setAddingActivity] = useState(false);
  // Kept after the modal closes so its title and colour do not change while it fades out.
  const [manualKind, setManualKind] = useState<SessionKind>('sleep');
  const [headerBottom, setHeaderBottom] = useState(0);
  const openManualActivity = (kind: SessionKind) => {
    setManualMenuOpen(false);
    const open = () => {
      setManualKind(kind);
      setAddingActivity(true);
    };
    // Night waking is a Premium activity, as on the activity screen.
    if (kind === 'nightWaking' && !proAccess) {
      openPaywall((unlocked) => {
        if (unlocked) open();
      });
      return;
    }
    open();
  };
  const regime = usePersonalRegimeStore((state) =>
    activeChildId ? state.regimes[activeChildId] : undefined,
  );
  const regimeDayProgress = usePersonalRegimeStore((state) =>
    activeChildId ? state.dayProgress[activeChildId] : undefined,
  );
  const ghostVisible = usePersonalRegimeStore((state) => state.ghostVisible);
  const setGhostVisible = usePersonalRegimeStore((state) => state.setGhostVisible);

  const syncCurrentDate = useCallback(() => {
    const nextToday = new Date();
    const previousToday = todayRef.current;
    if (!isSameDay(previousToday, nextToday)) {
      todayRef.current = nextToday;
      setToday(nextToday);
      setShownDay((current) => {
        if (!isSameDay(current, previousToday)) return current;
        return nextToday;
      });
      setMonthCursor((current) =>
        current.getFullYear() === previousToday.getFullYear() &&
        current.getMonth() === previousToday.getMonth()
          ? new Date(nextToday.getFullYear(), nextToday.getMonth(), 1)
          : current,
      );
      setWeekStart((current) =>
        isSameDay(current, startOfWeek(previousToday)) ? startOfWeek(nextToday) : current,
      );
    }
    setNow(nextToday.getTime());
  }, []);

  useEffect(() => {
    let alive = true;
    loadDaySessions(shownDay, activeChildId).then((loaded) => {
      if (!alive) return;
      setSessions(loaded.sessions);
      setNearby(loaded.nearby);
    });
    return () => {
      alive = false;
    };
  }, [shownDay, dataVersion, activeChildId]);

  useEffect(() => {
    if (!activeChild?.remoteId) return;
    // Neighbouring days are included so a feeding break crossing midnight is not
    // left unmeasured at a week boundary; weeks are merged one at a time.
    const startMs = new Date(
      shownDay.getFullYear(),
      shownDay.getMonth(),
      shownDay.getDate() - 1,
    ).getTime();
    const endMs = new Date(
      shownDay.getFullYear(),
      shownDay.getMonth(),
      shownDay.getDate() + 2,
    ).getTime();
    void syncChildHistory(activeChild.remoteId, activeChild.id, startMs, endMs)
      .then((applied) => {
        if (applied > 0) bumpDataVersion();
      })
      .catch(() => {});
  }, [activeChild?.id, activeChild?.remoteId, shownDay, bumpDataVersion]);

  useEffect(() => {
    if (!activeChild?.remoteId || overlay === 'none') return;
    const start = overlay === 'week'
      ? weekStart
      : new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1);
    const end = overlay === 'week'
      ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7)
      : new Date(start.getFullYear(), start.getMonth() + 1, 1);
    void loadChildHistoryRange(activeChild.remoteId, activeChild.id, start.getTime(), end.getTime())
      .then((applied) => {
        if (applied > 0) bumpDataVersion();
      })
      .catch(() => {});
  }, [
    activeChild?.id,
    activeChild?.remoteId,
    overlay,
    weekStart,
    monthCursor,
    bumpDataVersion,
  ]);

  const refreshSessions = useCallback(async () => {
    const loaded = await loadDaySessions(shownDay, activeChildId);
    setSessions(loaded.sessions);
    setNearby(loaded.nearby);
  }, [shownDay, activeChildId]);

  const openEntryEditor = useCallback((entry: ActivitySession) => setEntryToEdit(entry), []);
  const closeEntryEditor = useCallback(() => setEntryToEdit(null), []);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    syncCurrentDate();
    const id = overlay === 'none' ? setInterval(syncCurrentDate, 1000) : undefined;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncCurrentDate();
    });
    return () => {
      if (id) clearInterval(id);
      subscription.remove();
    };
  }, [syncCurrentDate, overlay]);

  const {
    zoom,
    gridStep,
    hourHeight,
    pinching,
    pinchOffset,
    clearPinchOffset,
    pinchGesture,
    scrollY,
    viewportHeight,
    pendingScrollY,
  } = usePinchZoom();

  /** Today, scrolled to the current time, with the week and month overlays closed. */
  const focusToday = useCallback(() => {
    const focusedToday = new Date();
    todayRef.current = focusedToday;
    pendingFocusAt.current = focusedToday.getTime();
    pendingScrollY.current = null;
    setToday(focusedToday);
    setNow(focusedToday.getTime());
    setShownDay(focusedToday);
    setWeekStart(startOfWeek(focusedToday));
    setMonthCursor(new Date(focusedToday.getFullYear(), focusedToday.getMonth(), 1));
    setOverlay('none');
    clearPinchOffset();
    setFocusRequestVersion((version) => version + 1);
  }, [clearPinchOffset, pendingScrollY]);

  const shownDayRef = useRef(shownDay);
  useEffect(() => {
    shownDayRef.current = shownDay;
  }, [shownDay]);

  // Coming back from another tab keeps the day that was open; only today is
  // scrolled on to the current time.
  useFocusEffect(
    useCallback(() => {
      const viewingToday = isSameDay(shownDayRef.current, todayRef.current);
      syncCurrentDate();
      if (!viewingToday) return;
      pendingFocusAt.current = Date.now();
      pendingScrollY.current = null;
      setFocusRequestVersion((version) => version + 1);
    }, [syncCurrentDate, pendingScrollY]),
  );

  // Pressing the calendar tab while already on it returns to the current event.
  const navigation = useNavigation();
  useEffect(
    () =>
      navigation.addListener('tabPress' as never, () => {
        if (navigation.isFocused()) focusToday();
      }),
    [navigation, focusToday],
  );

  const openWeek = () => {
    setWeekStart(startOfWeek(shownDay));
    clearPinchOffset();
    setOverlay('week');
  };
  const shiftWeek = (delta: number) =>
    setWeekStart(
      (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta * 7),
    );
  
  const switchPeriod = () => {
    if (overlay === 'week') {
      setMonthCursor(new Date(weekStart.getFullYear(), weekStart.getMonth(), 1));
      setOverlay('month');
      return;
    }
    setOverlay('week');
  };
  const closeOverlay = () => {
    setOverlay('none');
    
    syncCurrentDate();
  };
  const shiftMonth = (delta: number) =>
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  
  
  const shiftShownDay = (delta: number) =>
    setShownDay(
      (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta),
    );
  const goToDay = (date: Date) => {
    setShownDay(date);
    closeOverlay();
    
    
    const onToday = isSameDay(date, todayRef.current);
    const minutes = onToday
      ? (Date.now() -
          new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
        60000
      : 6 * 60;
    const target = (minutes / 60) * hourHeight - (onToday ? 140 : 20);
    scrollRef.current?.scrollTo({ y: Math.max(0, target), animated: false });
  };
  const pickDay = (day: number) =>
    goToDay(new Date(monthCursor.getFullYear(), monthCursor.getMonth(), day));

  const dayStartMs = new Date(
    shownDay.getFullYear(),
    shownDay.getMonth(),
    shownDay.getDate(),
  ).getTime();
  const dayEndMs = new Date(
    shownDay.getFullYear(),
    shownDay.getMonth(),
    shownDay.getDate() + 1,
  ).getTime();
  
  
  
  const openStats = () => {
    if (!proAccess) {
      openPaywall((unlocked) => {
        if (unlocked) setStatsVisible(true);
      });
      return;
    }
    setStatsVisible(true);
  };
  const dayStats = (
    <StatsModal
      visible={statsVisible}
      onClose={() => setStatsVisible(false)}
    />
  );

  const isToday = isSameDay(shownDay, today);
  const nowMinutes = (now - dayStartMs) / 60000;
  const totalHeight = 24 * hourHeight;
  const px = (minutes: number) => (minutes / 60) * hourHeight;

  const fulfillFocusRequest = useCallback(() => {
    const focusedAt = pendingFocusAt.current;
    if (focusedAt == null || !isToday || !timelineReady.current) return;

    pendingFocusAt.current = null;
    const targetY = timelineFocusTargetY(
      focusedAt,
      dayStartMs,
      hourHeight,
      viewportHeight.current,
      SCROLL_BOTTOM_PAD,
    );
    scrollY.current = targetY;
    scrollRef.current?.scrollTo({ y: targetY, animated: false });
  }, [dayStartMs, hourHeight, isToday, scrollY, viewportHeight]);

  useEffect(() => {
    if (focusRequestVersion === 0) return;
    const frame = requestAnimationFrame(fulfillFocusRequest);
    return () => cancelAnimationFrame(frame);
  }, [focusRequestVersion, fulfillFocusRequest]);

  const switchView = () => {
    // The timeline mounts anew, so it has to be scrolled to the current time again.
    if (compact && isToday) {
      timelineReady.current = false;
      pendingFocusAt.current = Date.now();
    }
    toggleView();
  };

  const clampDayMin = (m: number) => Math.max(0, Math.min(24 * 60, m));
  
  
  const localLive = { session, feeding, nightWaking };
  const remoteLiveItems = remoteLive
    .filter((item) => item.childId === activeChildId)
    .filter((item) => !localLive[item.track])
    .map((item) => ({ kind: item.kind, startedAt: item.startedAt, childId: item.childId }));
  const liveBlocks: LiveBlock[] = [];
  for (const item of [session, feeding, nightWaking, ...remoteLiveItems]) {
    if (!item || item.startedAt >= dayEndMs || now <= dayStartMs) continue;
    if (activeChildId && item.childId && item.childId !== activeChildId) continue;
    const startMin = clampDayMin((item.startedAt - dayStartMs) / 60000);
    const endMin = clampDayMin(nowMinutes);
    if (endMin <= startMin) continue;
    liveBlocks.push({
      kind: item.kind,
      start: item.startedAt,
      top: px(startMin),
      height: px(endMin) - px(startMin),
      proDetails: 'proDetails' in item ? item.proDetails : undefined,
    });
  }

  const liveFeedingStart = [feeding, ...remoteLiveItems].find(
    (item) =>
      item?.kind === 'feeding' &&
      !(activeChildId && item.childId && item.childId !== activeChildId),
  )?.startedAt;
  const feedingIntervals = useMemo(
    () => [
      ...nearbyFeedings,
      ...(liveFeedingStart === undefined
        ? []
        : [{ start: liveFeedingStart, end: Number.MAX_SAFE_INTEGER }]),
    ],
    [nearbyFeedings, liveFeedingStart],
  );

  const forecast = useFeedingForecast(activeChildId, liveFeedingStart, now, nearby);
  const feedingForecast = proAccess ? forecast : [];

  const zoomLabel =
    gridStep === 60 ? `1 ${t('unit.hours')}` : `${gridStep} ${t('unit.minutes')}`;

  return (
    <GestureHandlerRootView style={styles.container}>
      <ThemedView gradient style={styles.container}>
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={[
            styles.safe,
            Platform.OS === 'ios' && Platform.isPad && styles.ipadTopTabsInset,
          ]}>
          <View
            style={styles.header}
            onLayout={(event) => {
              const { y, height } = event.nativeEvent.layout;
              setHeaderBottom(y + height);
            }}>
            <View style={styles.headerLeft}>
            <Pressable
              accessibilityLabel={t('calendar.week')}
              onPress={openWeek}
              hitSlop={12}
              style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'calendar', android: 'calendar_month' }}
                size={22}
                weight="regular"
                tintColor={theme.text}
              />
            </Pressable>
              <Pressable
                accessibilityLabel={t(compact ? 'calendar.timelineView' : 'calendar.listView')}
                onPress={switchView}
                hitSlop={8}
                style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}>
                <CalendarViewIcon view={compact ? 'timeline' : 'list'} color={theme.text} />
              </Pressable>
            </View>
            <View style={styles.dateRow}>
              <Pressable
                accessibilityLabel={t('editor.prevDay')}
                onPress={() => shiftShownDay(-1)}
                hitSlop={12}
                style={({ pressed }) => [styles.dayArrow, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'chevron_left' }}
                  size={20}
                  weight="medium"
                  tintColor={theme.text}
                />
              </Pressable>
              <View style={styles.dateBlock}>
                <ThemedText style={styles.dateDay}>{pad2(shownDay.getDate())}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {pad2(shownDay.getMonth() + 1)}.{shownDay.getFullYear()}
                </ThemedText>
              </View>
              <Pressable
                accessibilityLabel={t('editor.nextDay')}
                onPress={() => shiftShownDay(1)}
                hitSlop={12}
                style={({ pressed }) => [styles.dayArrow, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right' }}
                  size={20}
                  weight="medium"
                  tintColor={theme.text}
                />
              </Pressable>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                accessibilityLabel={t('calendar.stats')}
                onPress={openStats}
                hitSlop={12}
                style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chart.bar', android: 'bar_chart' }}
                  size={22}
                  weight="regular"
                  tintColor={theme.text}
                />
              </Pressable>
              <Pressable
                accessibilityLabel={t('manual.title')}
                accessibilityState={{ expanded: manualMenuOpen }}
                onPress={() => setManualMenuOpen((open) => !open)}
                hitSlop={12}
                style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}>
                <ManualAddToggleIcon open={manualMenuOpen} color={theme.text} />
              </Pressable>
            </View>
          </View>

          {compact ? (
            <DayListView
              key={`${dayStartMs}-${focusRequestVersion}`}
              sessions={nearby}
              live={liveBlocks}
              dayStartMs={dayStartMs}
              now={now}
              onEdit={openEntryEditor}
              t={t}
            />
          ) : (
            <GestureDetector gesture={pinchGesture}>
              <ScrollView
                ref={scrollRef}
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                scrollEnabled={!pinching}
                scrollEventThrottle={16}
                contentOffset={pinchOffset ?? undefined}
                onScroll={(e) => {
                  scrollY.current = e.nativeEvent.contentOffset.y;
                }}
                onLayout={(e) => {
                  viewportHeight.current = e.nativeEvent.layout.height;
                  fulfillFocusRequest();
                }}
                onContentSizeChange={() => {
                  timelineReady.current = true;
                  if (pendingFocusAt.current != null) {
                    fulfillFocusRequest();
                    return;
                  }
                  const pending = pendingScrollY.current;
                  if (pending == null) return;
                  pendingScrollY.current = null;
                  scrollRef.current?.scrollTo({ y: pending, animated: false });
                }}>
                <View style={[styles.timeline, { height: totalHeight }]}>
                  <TimelineGrid
                    hourHeight={hourHeight}
                    step={gridStep}
                    hourLineColor={theme.border}
                    minorLineColor={theme.backgroundElement}
                  />

                  <LiveBlocks blocks={liveBlocks} t={t} />

                  <FeedingGaps
                    feedings={feedingIntervals}
                    hourHeight={hourHeight}
                    dayStartMs={dayStartMs}
                    t={t}
                  />

                  <TimelineBlocks
                    sessions={sessions}
                    hourHeight={hourHeight}
                    dayStartMs={dayStartMs}
                    onEdit={openEntryEditor}
                    t={t}
                  />

                  {ghostVisible && regime && (
                    <RegimeGhostBlocks
                      regime={regime}
                      progress={regimeDayProgress}
                      shownDay={shownDay}
                      hourHeight={hourHeight}
                    />
                  )}

                  {ghostVisible && (
                  <FeedingGhostBlocks
                    feedings={feedingForecast}
                    hourHeight={hourHeight}
                    dayStartMs={dayStartMs}
                  />
                )}

                {isToday && (
                    <View style={[styles.nowLine, { top: px(nowMinutes) }]} pointerEvents="none">
                      <View style={styles.nowDot} />
                      <View style={styles.nowBar} />
                    </View>
                  )}
                </View>
              </ScrollView>
            </GestureDetector>
          )}

          {sessions.length === 0 && liveBlocks.length === 0 && (
            <View style={styles.emptyOverlay} pointerEvents="none">
              <ThemedText type="small" themeColor="textSecondary">
                {t('calendar.empty')}
              </ThemedText>
            </View>
          )}

          {(regime || feedingForecast.length > 0) && !compact && (
            <RegimeGhostToggle
              active={ghostVisible}
              accessibilityLabel={t('calendar.regimeGhost')}
              onPress={() => setGhostVisible(!ghostVisible)}
            />
          )}

          {!compact && <ZoomBadge label={zoomLabel} zoom={zoom} />}

          {dayStats}

          <EntryEditor
            entry={entryToEdit}
            proActive={proAccess}
            onClose={closeEntryEditor}
            onChanged={refreshSessions}
          />
          <ManualAddMenu
            open={manualMenuOpen}
            top={headerBottom}
            closeLabel={t('editor.cancel')}
            t={t}
            onSelect={openManualActivity}
            onClose={() => setManualMenuOpen(false)}
          />
          <AddActivityModal
            visible={addingActivity}
            kind={manualKind}
            day={shownDay}
            proActive={proAccess}
            onClose={() => setAddingActivity(false)}
            onSave={addManualActivity}
          />

          
          <Modal
            visible={overlay !== 'none'}
            transparent
            animationType="fade"
            onRequestClose={closeOverlay}>
            {overlay === 'month' ? (
              <MonthView
                monthCursor={monthCursor}
                shownDay={shownDay}
                today={today}
                onShiftMonth={shiftMonth}
                onSwitchPeriod={switchPeriod}
                onClose={closeOverlay}
                onPickDay={pickDay}
              />
            ) : (
              <WeekView
                weekStart={weekStart}
                shownDay={shownDay}
                today={today}
                onShiftWeek={shiftWeek}
                onSwitchPeriod={switchPeriod}
                onClose={closeOverlay}
                onPickDay={goToDay}
              />
            )}
          </Modal>
        </SafeAreaView>
      </ThemedView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  ipadTopTabsInset: {
    paddingTop: 52,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    paddingBottom: Spacing.three,
  },
  headerLeft: {
    position: 'absolute',
    left: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerActions: {
    position: 'absolute',
    right: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerAction: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.5,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  dayArrow: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBlock: {
    alignItems: 'center',
  },
  dateDay: {
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SCROLL_BOTTOM_PAD,
  },
  timeline: {
    position: 'relative',
  },
  nowLine: {
    position: 'absolute',
    left: GUTTER - 4,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: TIMELINE_Z_INDEX.now,
  },
  nowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: NOW_COLOR,
  },
  nowBar: {
    flex: 1,
    height: 2,
    backgroundColor: NOW_COLOR,
  },
  emptyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
