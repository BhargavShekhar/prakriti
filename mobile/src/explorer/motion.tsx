import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const MotionAllowed = createContext(false);
export const useMotion = () => useContext(MotionAllowed);
export function MotionProvider({ children }: { children: ReactNode }) {
  const [enabled, set] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (live) set(!v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      live = false;
      set(!v);
    });
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return <MotionAllowed.Provider value={enabled}>{children}</MotionAllowed.Provider>;
}
export function feedback(kind: "choose" | "step" | "award") {
  if (Platform.OS === "web") return;
  const pulse =
    kind === "choose"
      ? Haptics.selectionAsync()
      : kind === "step"
        ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  void pulse.catch(() => {});
}
const enter = FadeIn.duration(180).easing(Platform.OS === "web" ? Easing.linear : Easing.out(Easing.quad));
export function Motion({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const enabled = useMotion();
  return (
    <Animated.View entering={enabled ? enter : undefined} style={style}>
      {children}
    </Animated.View>
  );
}
export function Trail({
  fraction,
  color = "#116B4D",
  label,
  count = 100,
}: {
  fraction: number;
  color?: string;
  label?: string;
  count?: number;
}) {
  const enabled = useMotion();
  const fill = useSharedValue(fraction);
  useEffect(() => {
    fill.value = enabled
      ? withTiming(fraction, { duration: 290, easing: Easing.out(Easing.cubic) })
      : fraction;
  }, [enabled, fraction, fill]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));
  return (
    <View
      accessible={!!label}
      accessibilityRole={label ? "progressbar" : undefined}
      accessibilityLabel={label}
      accessibilityValue={label ? { min: 0, max: count, now: Math.round(fraction * count) } : undefined}
      style={{ backgroundColor: "#dce7d8", height: 7, borderRadius: 4, overflow: "hidden" }}
    >
      <Animated.View
        style={[{ flex: 1, backgroundColor: color, borderRadius: 4, transformOrigin: "left center" }, style]}
      />
    </View>
  );
}
