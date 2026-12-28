import { memo, useEffect } from "react";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withRepeat,
} from "react-native-reanimated";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useMotion } from "../ui";

// Animate a pair of reflected-light layers on the compositor. The controls
// remain still and the river never intercepts taps meant for the scene.
const crests = Array.from(
  { length: 68 },
  (_, i) => "M" + ((i * 73) % 408) + " " + ((i * 31) % 222) + " q5 -2 " + (6 + (i % 15)) + " 0",
).join(" ");
const drops = Array.from(
  { length: 60 },
  (_, i) => "M" + ((i * 79) % 414) + " " + ((i * 17) % 401) + " l-2 11",
).join(" ");
export const Water = memo(function Water({
  paused,
  rain = false,
  overhead = false,
}: {
  paused: boolean;
  rain?: boolean;
  overhead?: boolean;
}) {
  const enabled = useMotion();
  const wave = useSharedValue(0);
  useEffect(() => {
    if (!enabled || paused) return;
    wave.value = 0;
    wave.value = withRepeat(withTiming(1, { duration: rain ? 1800 : 3500, easing: Easing.linear }), -1);
    return () => cancelAnimation(wave);
  }, [enabled, paused, wave, rain]);
  const outward = useAnimatedStyle(() => ({
    opacity: interpolate(wave.value, [0, 0.5, 1], [0.06, 0.4, 0.06]),
    transform: [{ translateX: interpolate(wave.value, [0, 0.5, 1], [0, 12, 0]) }],
  }));
  const inward = useAnimatedStyle(() => ({
    opacity: interpolate(wave.value, [0, 0.5, 1], [0.3, 0.06, 0.3]),
    transform: [{ scaleX: -1 }, { translateX: interpolate(wave.value, [0, 0.5, 1], [0, 12, 0]) }],
  }));
  const falling = useAnimatedStyle(() => ({
    opacity: interpolate(wave.value, [0, 0.15, 0.85, 1], [0, 0.58, 0.58, 0]),
    transform: [{ translateY: 90 * wave.value }],
  }));
  if (!enabled) return null;
  return (
    <View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      {[0, 1].map((i) => (
        <Animated.View
          key={i}
          style={[StyleSheet.absoluteFill, { top: overhead ? 0 : "39%" }, i ? inward : outward]}
        >
          <Svg height="100%" width="100%" viewBox="0 0 420 230" preserveAspectRatio="none">
            <Path d={crests} fill="none" stroke="#fffee1" strokeWidth={1.4} />
          </Svg>
        </Animated.View>
      ))}
      {rain && (
        <Animated.View style={[StyleSheet.absoluteFill, { top: -90 }, falling]}>
          <Svg height="100%" width="100%" viewBox="0 0 420 404" preserveAspectRatio="none">
            <Path d={drops} stroke="white" strokeWidth={1.3} />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
});
