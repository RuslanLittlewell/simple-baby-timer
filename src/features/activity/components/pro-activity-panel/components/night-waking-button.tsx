import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useActivityColors } from "@/hooks/use-activity-colors";
import { useT } from "@/state/app-state";

import { NIGHT_WAKING } from "../../../constants";
import { formatElapsed } from "../../../helpers";
import { TimerToggleIcon } from "../../timer-toggle-icon";
import { styles } from "../styles";

const TOGGLE_SIZE = 22;

interface NightWakingButtonProps {
  /** Seconds since the running night waking started, or null when none runs. */
  elapsed: number | null;
  disabled: boolean;
  onPress: () => void;
}

export function NightWakingButton({ elapsed, disabled, onPress }: NightWakingButtonProps) {
  const t = useT();
  const { surfaces } = useActivityColors();
  const surface = surfaces[NIGHT_WAKING.gradKey];
  const active = elapsed !== null;
  const label = t("kind.nightWaking");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? `${label}, ${t("activity.active")}` : label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.nightWakingButton,
        {
          backgroundColor: surface.fill,
          borderColor: active ? surface.activeBorder : surface.border,
        },
        active && styles.nightWakingButtonActive,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.nightWakingToggle} pointerEvents="none">
        <TimerToggleIcon active={active} surface={surface} size={TOGGLE_SIZE} />
      </View>
      {/* The running time takes the icon's slot, so the label never moves. */}
      <View style={styles.nightWakingIconSlot}>
        {active ? (
          <ThemedText
            numberOfLines={1}
            style={[styles.nightWakingElapsed, { color: surface.tint }]}
          >
            {formatElapsed(elapsed)}
          </ThemedText>
        ) : (
          <MaterialCommunityIcons name={NIGHT_WAKING.icon} size={24} color={surface.icon} />
        )}
      </View>
      <ThemedText numberOfLines={2} style={[styles.nightWakingLabel, { color: surface.label }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}
