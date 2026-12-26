import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
  type StyleProp,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Check, Star, type LucideIcon } from "lucide-react-native";

export const c = {
  ink: "#153E36",
  muted: "#4C6B62",
  green: "#11694F",
  cream: "#FAF9F0",
  mint: "#DFF3DD",
  gold: "#FFCB51",
  white: "#FFFFFF",
  line: "#DDE7DA",
  peach: "#FFE6CB",
  blue: "#DDF1FB",
  red: "#A23223",
};
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  group: { gap: 12 },
  card: {
    backgroundColor: c.white,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    borderColor: c.line,
    borderWidth: 1,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  grow: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  input: {
    backgroundColor: c.white,
    color: c.ink,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 50,
    fontFamily: "NunitoBody",
    fontSize: 16,
    borderColor: "#BBD1C6",
    borderWidth: 1.25,
  },
});
export function T({
  children,
  size = 16,
  color = c.ink,
  bold = false,
  center = false,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  bold?: boolean;
  center?: boolean;
}) {
  return (
    <Text
      style={{
        fontSize: size,
        lineHeight: Math.round(size * 1.32),
        fontFamily: bold ? "NunitoBlack" : "NunitoBody",
        color,
        textAlign: center ? "center" : "left",
        letterSpacing: size >= 22 ? -0.65 : 0,
      }}
    >
      {children}
    </Text>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return (
    <T size={27} bold>
      {children}
    </T>
  );
}
export function Hint({ children }: { children: ReactNode }) {
  return (
    <T size={14} color={c.muted}>
      {children}
    </T>
  );
}
export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: 5 }}>
      <T size={14} bold>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#657C75"
        style={[
          s.input,
          !!error && { borderColor: c.red },
          props.multiline && { minHeight: 90, textAlignVertical: "top" },
        ]}
        {...props}
      />
      <ErrorText message={error} />
    </View>
  );
}
const driver = Platform.OS !== "web";
function useMotion() {
  const [enabled, set] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => set(!v));
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => set(!v));
    return () => sub.remove();
  }, []);
  return enabled;
}
export function Motion({
  children,
  float = false,
  style,
}: {
  children: ReactNode;
  float?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const value = useRef(new Animated.Value(1)).current;
  const enabled = useMotion();
  useEffect(() => {
    if (!enabled) {
      value.setValue(1);
      return;
    }
    value.setValue(0);
    const animation = float
      ? Animated.loop(
          Animated.sequence(
            [1, 0].map((toValue) =>
              Animated.timing(value, {
                toValue,
                duration: 1400,
                useNativeDriver: driver,
                isInteraction: false,
              }),
            ),
          ),
        )
      : Animated.spring(value, { toValue: 1, friction: 9, tension: 110, useNativeDriver: driver });
    animation.start();
    return () => animation.stop();
  }, [value, float, enabled]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: float
            ? 1
            : value.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1], extrapolate: "clamp" }),
          transform: [
            { translateY: value.interpolate({ inputRange: [0, 1], outputRange: float ? [3, -4] : [18, 0] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Tap({
  children,
  onPress,
  style,
  disabled,
  label,
  selected,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  label?: string;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => {
        if (driver) void Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        style,
        disabled && { opacity: 0.48 },
        pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Btn({
  title,
  onPress,
  icon: Icon,
  tone = "green",
  disabled,
  busy,
}: {
  title: string;
  onPress: () => void;
  icon?: LucideIcon;
  tone?: "green" | "gold" | "mint" | "white";
  disabled?: boolean;
  busy?: boolean;
}) {
  const color = tone === "green" ? c.white : c.ink;
  return (
    <Tap
      disabled={disabled || busy}
      onPress={onPress}
      label={title}
      style={[
        s.row,
        s.center,
        {
          minHeight: 52,
          borderRadius: 18,
          paddingHorizontal: 14,
          paddingVertical: 10,
          backgroundColor: c[tone],
          borderBottomWidth: 3,
          borderBottomColor: tone === "green" ? "#094936" : tone === "gold" ? "#E99D29" : "#C6E3D0",
        },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={color} />
      ) : (
        Icon && <Icon size={21} color={color} strokeWidth={2.5} />
      )}
      <View style={{ flexShrink: 1 }}>
        <T center bold color={color}>
          {title}
        </T>
      </View>
    </Tap>
  );
}
export function Chip({ active, title, onPress }: { active: boolean; title: string; onPress: () => void }) {
  return (
    <Tap
      selected={active}
      onPress={onPress}
      style={[
        s.row,
        {
          maxWidth: "100%",
          gap: 5,
          paddingHorizontal: 13,
          minHeight: 44,
          paddingVertical: 8,
          borderRadius: 16,
          backgroundColor: active ? c.green : c.white,
          borderWidth: 1,
          borderColor: active ? c.green : c.line,
        },
      ]}
    >
      {active && (
        <Motion>
          <Check size={16} color={c.white} />
        </Motion>
      )}
      <View style={{ flexShrink: 1 }}>
        <T size={14} bold color={active ? c.white : c.ink}>
          {title}
        </T>
      </View>
    </Tap>
  );
}
export function Page({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 38 }}
    >
      <Motion style={{ gap: 16 }}>{children}</Motion>
    </ScrollView>
  );
}
export function ErrorText({ message }: { message?: string }) {
  return message ? (
    <View accessibilityLiveRegion="polite">
      <T color={c.red} size={15}>
        {message}
      </T>
    </View>
  ) : null;
}
export function Loading({ error, retry }: { error?: string; retry: () => void }) {
  return (
    <View style={[s.group, s.center, { padding: 24 }]}>
      {error ? (
        <>
          <ErrorText message={error} />
          <Btn title="Try again" onPress={retry} />
        </>
      ) : (
        <ActivityIndicator color={c.green} />
      )}
    </View>
  );
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  async function run(task: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { busy, error, run, clear: () => setError("") };
}

export function Celebration() {
  const progress = useRef(new Animated.Value(0)).current;
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const animation = Animated.timing(progress, { toValue: 1, duration: 1250, useNativeDriver: driver });
    animation.start();
    return () => animation.stop();
  }, [motion, progress]);
  if (!motion) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.center]}>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i * 2 * Math.PI) / 14;
        const r = i % 2 ? 112 : 148;
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              opacity: progress.interpolate({ inputRange: [0, 0.12, 0.7, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: Animated.multiply(progress, Math.cos(angle) * r) },
                { translateY: Animated.multiply(progress, Math.sin(angle) * r * 0.67) },
                { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "200deg"] }) },
              ],
            }}
          >
            <Star
              color={i % 2 ? "#ED9820" : c.green}
              fill={i % 2 ? c.gold : "#9DDC6C"}
              size={i % 2 ? 16 : 23}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}
