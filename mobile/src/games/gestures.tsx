import { useRef, type ReactNode } from "react";
import { View, type LayoutRectangle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Path } from "react-native-svg";
import { c, s, T, Tap, useMotion } from "../ui";

export function SortBins({
  paused,
  choose,
  children,
}: {
  paused: boolean;
  choose: (i: number) => void;
  children: ReactNode;
}) {
  const motion = useMotion();
  const x = useSharedValue(0),
    y = useSharedValue(0);
  // The token and bins share a parent, so scrolling and safe area offsets cancel out.
  const origin = useRef<LayoutRectangle | null>(null),
    bins = useRef<LayoutRectangle[]>([]);
  function drop(dx: number, dy: number) {
    const start = origin.current;
    if (!start || paused) return;
    const px = start.x + start.width / 2 + dx,
      py = start.y + start.height / 2 + dy;
    const hit = bins.current.findIndex(
      (b) => b && px >= b.x && px <= b.x + b.width && py >= b.y && py <= b.y + b.height,
    );
    if (hit >= 0) choose(hit);
  }
  const pan = usePanGesture({
    enabled: !paused,
    minDistance: 5,
    maxPointers: 1,
    onUpdate: (e) => {
      "worklet";
      x.value = e.translationX;
      y.value = e.translationY;
    },
    onDeactivate: (e) => {
      "worklet";
      if (!e.canceled) scheduleOnRN(drop, e.translationX, e.translationY);
    },
    onFinalize: () => {
      "worklet";
      x.value = motion ? withTiming(0, { duration: 145 }) : 0;
      y.value = motion ? withTiming(0, { duration: 145 }) : 0;
    },
  });
  const follow = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        padding: 12,
        rowGap: 12,
      }}
    >
      <View
        style={{ width: "100%", alignItems: "center", zIndex: 2 }}
        onLayout={(e) => {
          origin.current = e.nativeEvent.layout;
        }}
      >
        <GestureDetector gesture={pan} touchAction="none">
          <Animated.View testID="sort-item" style={{ width: 106, height: 106 }}>
            <Animated.View style={follow}>{children}</Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>
      {["Plastic", "Metal", "Mixed"].map((bin, i) => (
        <View
          key={bin}
          onLayout={(e) => {
            bins.current[i] = e.nativeEvent.layout;
          }}
          style={{ width: "31%" }}
        >
          <Tap
            label={bin}
            onPress={() => choose(i)}
            disabled={paused}
            style={[
              s.center,
              { backgroundColor: c.cream, borderRadius: 14, paddingVertical: 9, gap: 3, minHeight: 82 },
            ]}
          >
            <Svg width={38} height={35} viewBox="0 0 40 38">
              <Path d="M5 10H35L31 35H9Z" fill={["#349b9c", "#6480a0", "#b26042"][i]} />
              <Path
                d="M3 9H37M14 8V4H26V8"
                stroke={c.forest}
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path d="M15 16L16 28M25 16L24 28" stroke={c.cream} strokeWidth={3} strokeLinecap="round" />
            </Svg>
            <T bold center size={15}>
              {bin}
            </T>
          </Tap>
        </View>
      ))}
    </View>
  );
}

export function SwipeTurtle({
  paused,
  step,
  children,
}: {
  paused: boolean;
  step: (delta: number) => void;
  children: ReactNode;
}) {
  const pan = usePanGesture({
    enabled: !paused,
    minDistance: 12,
    maxPointers: 1,
    runOnJS: true,
    onDeactivate: ({ translationX: x, translationY: y, canceled }) => {
      if (!canceled && Math.max(Math.abs(x), Math.abs(y)) >= 18)
        step(Math.abs(x) > Math.abs(y) ? Math.sign(x) : 5 * Math.sign(y));
    },
  });
  return (
    <GestureDetector gesture={pan} touchAction="none">
      <View testID="swipe-turtle">{children}</View>
    </GestureDetector>
  );
}
