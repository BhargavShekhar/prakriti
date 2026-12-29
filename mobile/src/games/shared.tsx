import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AppState,
  BackHandler,
  useWindowDimensions,
  View,
  Modal,
  ScrollView,
  AccessibilityInfo,
  Platform,
  Pressable,
  Image,
  Text,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  X,
  Maximize,
  Minimize,
  type LucideIcon,
} from "lucide-react-native";
import { createAudioPlayer } from "expo-audio";
import { T, Tap, s, c, Title, Hint } from "../ui";
import type { Go } from "../api";

const sounds = {
  river: require("../../assets/games/river.mp3"),
  wind: require("../../assets/games/wind.wav"),
  splash: require("../../assets/games/splash.mp3"),
  switch: require("../../assets/games/switch.mp3"),
  snip: require("../../assets/games/snip.mp3"),
  miss: require("../../assets/games/miss.mp3"),
  bell: require("../../assets/games/bell.mp3"),
  paddle: require("../../assets/games/paddle.mp3"),
  magpie: require("../../assets/games/magpie.wav"),
  goral: require("../../assets/games/goral.wav"),
  marmot: require("../../assets/games/marmot.wav"),
  kingfisher: require("../../assets/games/kingfisher.wav"),
  plant: require("../../assets/games/plant.wav"),
  fire: require("../../assets/games/fire.wav"),
  shutter: require("../../assets/games/shutter.wav"),
  step: require("../../assets/games/step.wav"),
  reply: require("../../assets/games/reply.wav"),
};
export type Cue = keyof typeof sounds;
export function useSound(loop: "river" | "wind", muted: boolean, active: boolean) {
  const players = useRef<Map<Cue, ReturnType<typeof createAudioPlayer>> | null>(null);
  const [failed, fail] = useState(false);
  const started = useRef(false);
  useLayoutEffect(() => {
    const pool = new Map<Cue, ReturnType<typeof createAudioPlayer>>();
    players.current = pool;
    return () => {
      // Block queued game callbacks before tearing down the native players.
      players.current = null;
      for (const player of pool.values()) {
        try {
          player.pause();
        } catch {
          // A failed player still needs to be released.
        }
        try {
          player.release();
        } catch {
          // Keep shutting down the remaining players.
        }
      }
    };
  }, []);
  function play(cue?: Cue, force = false) {
    const pool = players.current;
    if (!pool || !active || (!force && (muted || failed))) return;
    try {
      const get = (key: Cue) => {
        let p = pool.get(key);
        if (!p) {
          p = createAudioPlayer(sounds[key]);
          pool.set(key, p);
        }
        return p;
      };
      started.current = true;
      const bg = get(loop);
      if (!bg.playing) {
        bg.loop = true;
        bg.play();
      }
      if (cue) {
        const p = get(cue);
        if (p.isLoaded) void p.seekTo(0).catch(() => {});
        p.play();
      }
      if (force) fail(false);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    if (!active || muted || failed) {
      players.current?.forEach((p) => p.pause());
    } else if (started.current) play();
  }, [active, muted, failed]);
  return { play, failed };
}
export function useActive() {
  const [on, set] = useState(AppState.currentState !== "background");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => set(state === "active"));
    return () => sub.remove();
  }, []);
  return on;
}
export function useBack(back: () => void) {
  const onBack = useEffectEvent(back);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, []);
}
export function Live({ children }: { children: string }) {
  useEffect(() => {
    if (children && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(children);
  }, [children]);
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={{ color: c.ink, fontFamily: "NunitoBody", fontSize: 16, lineHeight: 21 }}
    >
      {children}
    </Text>
  );
}
export function Tool({
  title,
  icon: Icon,
  onPress,
  selected,
  disabled,
  compact = false,
  dark = false,
}: {
  title: string;
  icon?: LucideIcon;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
  dark?: boolean;
}) {
  const ink = selected ? c.ink : dark ? c.cream : c.green;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        s.center,
        {
          gap: 5,
          backgroundColor: selected ? c.gold : dark ? "transparent" : c.white,
          borderRadius: 12,
          minWidth: 48,
          minHeight: 48,
          paddingHorizontal: compact ? 0 : dark ? 4 : 10,
          opacity: pressed ? 0.72 : disabled ? 0.55 : 1,
        },
      ]}
    >
      {Icon && <Icon color={ink} size={21} />}
      {!compact && (
        <T bold color={ink} size={dark ? 14 : 15}>
          {title}
        </T>
      )}
    </Pressable>
  );
}
export const GameDisplay = createContext({ fullscreen: false, setFullscreen: (_value: boolean) => {} });

export function GameBar({
  back,
  backLabel = "All games",
  muted,
  failed,
  toggle,
  children,
}: {
  back: () => void;
  backLabel?: string;
  muted: boolean;
  failed: boolean;
  toggle: () => void;
  children?: ReactNode;
}) {
  const { fullscreen, setFullscreen } = useContext(GameDisplay);
  const { width, fontScale } = useWindowDimensions();
  const compact = fullscreen || width < 370 || fontScale > 1.15;
  // Keep the game mounted while resizing. Restore the app frame on every exit path.
  useLayoutEffect(() => () => setFullscreen(false), [setFullscreen]);
  useEffect(() => {
    if (Platform.OS !== "web" || !fullscreen) return;
    const sync = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      if (document.fullscreenElement === document.documentElement)
        void document.exitFullscreen().catch(() => {});
    };
  }, [fullscreen, setFullscreen]);
  function resize() {
    if (!fullscreen && Platform.OS === "web" && document.fullscreenEnabled) {
      // Embedded browsers can deny the request. The expanded in-app view still works.
      void document.documentElement.requestFullscreen().catch(() => {});
    }
    setFullscreen(!fullscreen);
  }
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: c.forest,
          gap: 0,
          paddingHorizontal: 4,
          flexWrap: "wrap",
          justifyContent: "space-between",
        },
      ]}
    >
      <Tool title={backLabel} icon={ArrowLeft} onPress={back} dark compact={compact} />
      {children}
      <Tool
        title={failed ? "Retry sound" : muted ? "Enable sound" : "Mute sound"}
        icon={muted || failed ? VolumeX : Volume2}
        onPress={toggle}
        dark
        compact={!failed || compact}
      />
      <Tool
        title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        icon={fullscreen ? Minimize : Maximize}
        onPress={resize}
        dark
        compact
      />
    </View>
  );
}
export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  return (
    <Modal transparent visible onRequestClose={close} animationType="none">
      <SafeAreaView style={[s.grow, { backgroundColor: "#103f32ac", justifyContent: "flex-end" }]}>
        <View
          accessibilityViewIsModal
          style={{
            width: "100%",
            maxWidth: 560,
            alignSelf: "center",
            maxHeight: "95%",
            backgroundColor: c.cream,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }}
        >
          <View style={[s.row, { padding: 16 }]}>
            <View style={s.grow}>
              <Title>{title}</Title>
            </View>
            <Tool title="Close" compact icon={X} onPress={close} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24, gap: 14 }}>
            {children}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
export const finds = [
  require("../../assets/games/find0.png"),
  require("../../assets/games/find1.png"),
  require("../../assets/games/find2.png"),
  require("../../assets/games/find3.png"),
  require("../../assets/games/find4.png"),
  require("../../assets/games/find5.png"),
];
export function Habitat({ slug }: { slug: string }) {
  return (
    <Image
      source={finds[slug === "mountain" ? 0 : slug === "varanasi" ? 3 : 1]}
      style={{ width: 56, height: 70 }}
      resizeMode="contain"
    />
  );
}
export const ghats = require("../../assets/games/ghats.png");
const games = [
  {
    key: "Echoes",
    title: "Echoes of the Mountains",
    art: require("../../assets/games/valley.jpg"),
    line: "Walk with Asha and fill your field guide with birds, plants and mammals.",
  },
  {
    key: "Ganga",
    title: "Save the Ganga",
    art: ghats,
    line: "Steer your boat, clean up the river and bring wildlife back across eight missions.",
  },
] as const;
export function Games({ go, full = false }: { go: Go; full?: boolean }) {
  return (
    <View style={{ gap: 14 }}>
      <Title>{full ? "Choose a game" : "Explore & Play"}</Title>
      {games.map((g) => (
        <Tap
          key={g.key}
          label={g.title + ". " + g.line}
          onPress={() => go(g.key)}
          style={{ flexDirection: full ? "column" : "row", alignItems: full ? "stretch" : "center", gap: 12 }}
        >
          <View style={{ width: full ? "100%" : "37%", aspectRatio: full ? 2 : 1.07 }}>
            <Image
              source={g.art}
              style={{ ...StyleSheet.absoluteFill, width: "100%", height: "100%", borderRadius: 14 }}
            />
            <View
              style={[
                s.center,
                {
                  position: "absolute",
                  right: 7,
                  bottom: 7,
                  height: 38,
                  width: 38,
                  borderRadius: 19,
                  backgroundColor: c.forest,
                },
              ]}
            >
              <Play size={18} fill={c.cream} color={c.cream} />
            </View>
          </View>
          <View style={full ? {} : s.grow}>
            <T bold size={18}>
              {g.title}
            </T>
            <Hint>{g.line}</Hint>
          </View>
        </Tap>
      ))}
    </View>
  );
}
