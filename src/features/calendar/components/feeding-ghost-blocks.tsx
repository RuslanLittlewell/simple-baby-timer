import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useActivityColors } from '@/hooks/use-activity-colors';
import { type ForecastFeeding } from '@/lib/feeding-forecast';

import { GUTTER, KIND_META, SCREEN_WIDTH, TIMELINE_Z_INDEX } from '../constants';
import { fmtTime } from '../helpers';
import { sessionLayout } from './timeline-blocks/helpers';

interface FeedingGhostBlocksProps {
  feedings: ForecastFeeding[];
  hourHeight: number;
  dayStartMs: number;
}

/**
 * The expected meals, on the right half where recorded feedings are drawn.
 */
export const FeedingGhostBlocks = memo(function FeedingGhostBlocks({
  feedings,
  hourHeight,
  dayStartMs,
}: FeedingGhostBlocksProps) {
  const { accent } = useActivityColors();

  return (
    <View pointerEvents="none" style={styles.layer}>
      {feedings.map((feeding) => {
        const layout = sessionLayout(feeding.start, feeding.end, dayStartMs, hourHeight);
        if (!layout) return null;
        return (
          <View
            key={feeding.start}
            style={[
              styles.block,
              {
                top: layout.top,
                height: layout.spanHeight,
                borderColor: accent.feed,
                // The accent with a little of its own colour as the fill.
                backgroundColor: `${accent.feed}26`,
              },
            ]}>
            <MaterialCommunityIcons name={KIND_META.feeding.icon} size={14} color={accent.feed} />
            <ThemedText style={[styles.label, { color: accent.feed }]}>
              {fmtTime(feeding.start)}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: TIMELINE_Z_INDEX.ghost,
  },
  block: {
    position: 'absolute',
    right: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    width: (SCREEN_WIDTH - GUTTER - Spacing.two) / 2,
    borderRadius: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '600',
  },
});
