import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MotionProvider, Motion } from "./src/explorer/motion";
import { PassportProvider } from "./src/explorer/passport";
import { AccountPortrait } from "./src/explorer/Collection";
import { useEffect, useState, useRef } from "react";
import { BackHandler, View, StyleSheet, Platform, KeyboardAvoidingView, Text } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { ArrowLeft, BookOpen, Camera, Compass, House, Map as MapIcon, Sparkles } from "lucide-react-native";
import { type Screen, type Student, session, onExpiry } from "./src/api";
import { Loading, Page, Tap, T, s, c } from "./src/ui";
import { Auth, Account, Home } from "./src/Home";
import { Journal, Observe, useDiscovery } from "./src/Observe";
import { type Drafts, QuizList, Quiz, CheckInForm, Ranks } from "./src/Quiz";
import { Discoveries } from "./src/Discoveries";
import { Ganga } from "./src/games/ganga";
import { Echoes } from "./src/games/echoes";
import { GameDisplay, Games } from "./src/games/shared";

import { EBGaramond_700Bold } from "@expo-google-fonts/eb-garamond/700Bold";
import Svg, { Path } from "react-native-svg";

const tabs = [
  ["Home", House],
  ["Quizzes", Sparkles],
  ["Observe", Camera],
  ["Map", MapIcon],
  ["Journal", BookOpen],
] as const;

function Explorer({ user, exit }: { user: Student; exit: () => void }) {
  const [screen, setScreen] = useState<Screen>("Home");
  const [origin, setOrigin] = useState<Screen>("Home");
  const discovery = useDiscovery();
  const drafts = useRef<Drafts>({});
  function go(next: Screen) {
    if (next !== "Journal") {
      focusEntry("");
      setSaved(false);
    }
    setOrigin(screen);
    setScreen(next);
  }
  const [attempt, setAttempt] = useState("");
  const [entry, focusEntry] = useState("");
  const [saved, setSaved] = useState(false);
  const inside =
    !!attempt || ["Games", "Echoes", "Ganga", "Account", "Check-in", "Ranks", "Observe"].includes(screen);
  const backTo = screen === "Ranks" || screen === "Observe" || screen === "Account" ? origin : "Home";
  function back() {
    if (discovery.save.busy) return;
    if (attempt) setAttempt("");
    else setScreen(backTo);
  }
  useEffect(() => {
    if (screen === "Echoes" || screen === "Ganga") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "Home") return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [screen, attempt, backTo, discovery.save.busy]);

  if (screen === "Echoes")
    return (
      <Motion style={s.grow}>
        <Echoes user={user.id} exit={() => go("Games")} />
      </Motion>
    );
  if (screen === "Ganga")
    return (
      <Motion style={s.grow}>
        <Ganga exit={() => go("Games")} />
      </Motion>
    );
  return (
    <>
      <View
        style={[
          s.row,
          {
            backgroundColor: inside ? c.cream : c.forest,
            paddingHorizontal: 20,
            paddingVertical: 8,
            justifyContent: "space-between",
          },
        ]}
      >
        {inside ? (
          <Tap disabled={discovery.save.busy} onPress={back} style={[s.row, { minHeight: 44 }]}>
            <ArrowLeft size={22} color={c.ink} />
            <T bold>{attempt ? "Quizzes" : backTo}</T>
          </Tap>
        ) : (
          <View style={[s.row, { gap: 6 }]}>
            <Svg width={32} height={32} viewBox="0 0 48 48">
              <Path d="M22 28C18 12 31 6 45 4c1 15-5 28-23 24Z" fill="#41964a" />
              <Path d="M22 33C6 34 2 24 2 13c14 1 22 7 20 20Z" fill="#84be42" />
              <Path
                d="M22 43C20 31 27 20 37 13M22 35Q20 28 10 21"
                fill="none"
                stroke={c.cream}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </Svg>
            <T size={24} bold color={c.cream}>
              Prakriti
            </T>
          </View>
        )}
        {screen !== "Account" && !inside && (
          <Tap
            label="My account"
            onPress={() => go("Account")}
            style={[
              s.center,
              {
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: c.cream,
              },
            ]}
          >
            <AccountPortrait />
          </Tap>
        )}
        {inside && <Compass color={c.green} />}
      </View>
      <Motion style={s.grow} key={attempt || screen}>
        {screen === "Home" && (
          <Home
            viewPhoto={(id) => {
              focusEntry(id);
              go("Journal");
            }}
            open={(id) => {
              setAttempt(id);
              go("Quizzes");
            }}
            user={user}
            go={go}
            draft={!!discovery.draft.photo}
          />
        )}
        {screen === "Observe" && (
          <Observe
            discovery={discovery}
            done={() => {
              focusEntry("");
              setSaved(true);
              setScreen("Journal");
            }}
          />
        )}
        {screen === "Journal" && <Journal entry={entry} go={go} saved={saved} />}
        {screen === "Quizzes" &&
          (attempt ? (
            <Quiz drafts={drafts.current} id={attempt} leave={back} />
          ) : (
            <QuizList open={setAttempt} go={go} />
          ))}
        {screen === "Map" && <Discoveries />}
        {screen === "Games" && (
          <Page>
            <Games go={go} full />
          </Page>
        )}
        {screen === "Check-in" && <CheckInForm go={go} />}
        {screen === "Ranks" && <Ranks />}
        {screen === "Account" && <Account draft={!!discovery.draft.photo} user={user} exit={exit} />}
      </Motion>
      {!inside && (
        <View
          style={[
            s.row,
            {
              gap: 0,
              paddingHorizontal: 5,
              paddingBottom: 8,
              marginTop: 16,
              backgroundColor: c.forest,
              borderTopWidth: 1,
              borderColor: c.line,
            },
          ]}
        >
          {tabs.map(([tab, Icon]) => {
            const active = screen === tab;
            const camera = tab === "Observe";
            return (
              <Tap
                key={tab}
                label={tab}
                selected={active}
                style={[
                  s.grow,
                  s.center,
                  { gap: 3, minHeight: 55, borderTopWidth: 3, borderColor: active ? c.gold : "transparent" },
                ]}
                onPress={() => {
                  focusEntry("");
                  setSaved(false);
                  go(tab);
                }}
              >
                <View
                  style={[
                    s.center,
                    {
                      height: 33,
                      width: 52,
                      borderRadius: 20,
                      backgroundColor: "transparent",
                    },
                    camera && {
                      marginTop: -20,
                      height: 54,
                      width: 54,
                      borderRadius: 28,
                      backgroundColor: c.gold,
                      borderWidth: 3,
                      borderColor: c.forest,
                    },
                  ]}
                >
                  <Icon
                    size={camera ? 26 : 22}
                    color={camera ? c.forest : active ? c.gold : c.cream}
                    strokeWidth={active ? 2.8 : 2.2}
                  />
                </View>
                <T size={12} bold color={active ? c.gold : c.cream}>
                  {tab}
                </T>
              </Tap>
            );
          })}
        </View>
      )}
    </>
  );
}

export default function App() {
  const [fonts, fontError] = useFonts({
    Guide: EBGaramond_700Bold,
    NunitoBody: Nunito_600SemiBold,
    NunitoBlack: Nunito_900Black,
  });
  const [fullscreen, setFullscreen] = useState(false);
  const [user, setUser] = useState<Student | null>();
  const [error, setError] = useState("");
  function restore() {
    setError("");
    session().then(setUser, (e) => setError(e.message));
  }
  useEffect(() => {
    onExpiry(() => setUser(null));
    restore();
    return () => onExpiry();
  }, []);
  return (
    <GestureHandlerRootView style={s.grow}>
      <MotionProvider>
        <SafeAreaProvider style={{ backgroundColor: "#E0EBE4" }}>
          <StatusBar style="dark" hidden={fullscreen} />
          <NavigationBar hidden={fullscreen} style="dark" />
          <GameDisplay.Provider value={{ fullscreen, setFullscreen }}>
            <SafeAreaView style={[styles.frame, fullscreen && { maxWidth: "100%" }]}>
              <KeyboardAvoidingView style={s.grow} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                {fontError ? (
                  <Text>Could not load the app fonts. Please reopen Prakriti.</Text>
                ) : !fonts || user === undefined ? (
                  <Loading error={error} retry={restore} />
                ) : user ? (
                  <PassportProvider key={user.id} user={user.id}>
                    <Explorer user={user} exit={() => setUser(null)} />
                  </PassportProvider>
                ) : (
                  <Auth enter={setUser} />
                )}
              </KeyboardAvoidingView>
            </SafeAreaView>
          </GameDisplay.Provider>
        </SafeAreaProvider>
      </MotionProvider>
    </GestureHandlerRootView>
  );
}
const styles = StyleSheet.create({
  frame: { flex: 1, width: "100%", maxWidth: 560, alignSelf: "center", backgroundColor: c.cream },
});
