import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { StyleSheet, View } from "react-native";

import { type ActivitySurface } from "@/constants/activities";

import { CONTROL_SIZE } from "../constants";

interface TimerToggleIconProps {
  active: boolean;
  surface: ActivitySurface;
  /** Circle diameter; the glyph scales with it. */
  size?: number;
}

export function TimerToggleIcon({ active, surface, size = CONTROL_SIZE }: TimerToggleIconProps) {
  const glyphSize = Math.round((size * 20) / CONTROL_SIZE);
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: surface.control,
          borderColor: surface.controlBorder,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={active ? "stop" : "play"}
        size={glyphSize}
        color={surface.controlIcon}
        // The play triangle reads off-centre without a nudge to the right.
        style={!active && { marginLeft: glyphSize / 10 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
