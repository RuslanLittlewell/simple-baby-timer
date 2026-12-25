import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";

import { styles } from "./styles";

interface DurationBadgeProps {
  label: string;
  color: string;
}

export function DurationBadge({ label, color }: DurationBadgeProps) {
  return (
    <View style={[styles.durationBadge, { borderColor: color }]}>
      <ThemedText style={[styles.durationText, { color }]} numberOfLines={1}>
        {label}
      </ThemedText>
    </View>
  );
}
