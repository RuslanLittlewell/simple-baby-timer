import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { type ActivitySession } from "@/lib/activity-store";

import { breastSideMarker } from "../../breast-side-marker";
import { proDetailsIcon } from "../../pro-details";
import { DurationBadge } from "./duration-badge";
import { styles } from "./styles";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

interface BlockContentProps {
  icon: IconName;
  proDetails?: ActivitySession["proDetails"];
  hasNotes?: boolean;
  color: string;
  title: string;
  detail?: string;
  time?: string;
  duration?: string;
}

export function BlockContent({
  icon,
  proDetails,
  hasNotes = false,
  color,
  title,
  detail,
  time,
  duration,
}: BlockContentProps) {
  const proIcon = proDetailsIcon(proDetails);
  const sideMarker = breastSideMarker(proDetails);

  const durationBadge = duration ? (
    <DurationBadge label={duration} color={color} />
  ) : null;

  return (
    <View style={styles.blockContent}>
      <View style={styles.blockRow}>
        <MaterialCommunityIcons name={icon} size={14} color={color} />
        {proIcon && (
          <MaterialCommunityIcons name={proIcon} size={14} color={color} />
        )}
        {sideMarker && (
          <ThemedText style={[styles.breastSideMarker, { color }]}>
            {sideMarker}
          </ThemedText>
        )}
        {hasNotes && (
          <MaterialCommunityIcons name="note-text-outline" size={14} color={color} />
        )}
        <ThemedText style={[styles.blockTitle, { color }]} numberOfLines={1}>
          {title}
          {detail ?? ""}
        </ThemedText>
        {!time && durationBadge}
      </View>
      {time && (
        <View style={styles.timeRow}>
          <ThemedText style={[styles.blockTime, { color }]} numberOfLines={1}>
            {time}
          </ThemedText>
          {durationBadge}
        </View>
      )}
    </View>
  );
}
