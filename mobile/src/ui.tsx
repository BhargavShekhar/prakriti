import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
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
import { Motion } from "./explorer/motion";
export { Motion, useMotion } from "./explorer/motion";
import { Check, type LucideIcon } from "lucide-react-native";

export const c = {
  forest: "#103F32",
  ink: "#133F32",
  muted: "#49665B",
  green: "#116B4D",
  cream: "#FCFAF2",
  mint: "#DAEFDE",
  gold: "#FFCA49",
  white: "#FFFFFF",
  line: "#DDE7DA",
  peach: "#FFE6CB",
  blue: "#DDF1FB",
  red: "#A73024",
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
    borderColor: "#799284",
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
    <Text
      accessibilityRole="header"
      style={{ fontFamily: "Guide", fontSize: 32, lineHeight: 37, color: c.ink, letterSpacing: -0.7 }}
    >
      {children}
    </Text>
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
      onPress={onPress}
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
      <View style={{ gap: 16 }}>{children}</View>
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
