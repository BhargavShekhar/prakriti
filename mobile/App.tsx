import { useEffect, useState } from "react";
import { BackHandler, View, StyleSheet, Platform, KeyboardAvoidingView, Text } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Compass,
  House,
  Leaf,
  Map as MapIcon,
  Sparkles,
} from "lucide-react-native";
import { type Screen, type Student, session, onExpiry } from "./src/api";
import { Loading, Tap, T, s, c } from "./src/ui";
import { Auth, Account, Home } from "./src/Home";
import { Journal, Observe, useDiscovery } from "./src/Observe";
import { QuizList, Quiz, CheckInForm, Ranks } from "./src/Quiz";
import { Discoveries } from "./src/Discoveries";
import { Ganga } from "./src/Ganga";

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
  function go(next: Screen) {
    setOrigin(screen);
    setScreen(next);
  }
  const [attempt, setAttempt] = useState("");
  const [saved, setSaved] = useState(false);
  const inside = !!attempt || ["Ganga", "Account", "Check-in", "Ranks", "Observe"].includes(screen);
  const backTo = screen === "Ranks" || screen === "Observe" || screen === "Account" ? origin : "Home";
  function back() {
    if (discovery.save.busy) return;
    if (attempt) setAttempt("");
    else setScreen(backTo);
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "Home") return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [screen, attempt, backTo, discovery.save.busy]);

  return (
    <>
      <View style={[s.row, { paddingHorizontal: 20, paddingVertical: 10, justifyContent: "space-between" }]}>
        {inside ? (
          <Tap disabled={discovery.save.busy} onPress={back} style={[s.row, { minHeight: 44 }]}>
            <ArrowLeft size={22} color={c.ink} />
            <T bold>{attempt ? "Quizzes" : backTo}</T>
          </Tap>
        ) : (
          <View style={[s.row, { gap: 6 }]}>
            <Leaf color={c.green} fill="#ABE070" size={28} strokeWidth={2.4} />
            <T size={24} bold>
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
                backgroundColor: c.peach,
                borderWidth: 2,
                borderColor: "#F4CA96",
              },
            ]}
          >
            <T size={19} bold>
              {user.name[0]?.toUpperCase()}
            </T>
          </Tap>
        )}
        {inside && <Compass color={c.green} />}
      </View>
      <View style={s.grow} key={screen}>
        {screen === "Home" && <Home user={user} go={go} draft={!!discovery.draft.photo} />}
        {screen === "Observe" && (
          <Observe
            discovery={discovery}
            done={() => {
              setSaved(true);
              setScreen("Journal");
            }}
          />
        )}
        {screen === "Journal" && <Journal go={go} saved={saved} />}
        {screen === "Quizzes" &&
          (attempt ? <Quiz id={attempt} leave={back} /> : <QuizList open={setAttempt} go={go} />)}
        {screen === "Map" && <Discoveries />}
        {screen === "Ganga" && <Ganga />}
        {screen === "Check-in" && <CheckInForm go={go} />}
        {screen === "Ranks" && <Ranks />}
        {screen === "Account" && <Account draft={!!discovery.draft.photo} user={user} exit={exit} />}
      </View>
      {!inside && (
        <View
          style={[
            s.row,
            {
              gap: 0,
              paddingHorizontal: 5,
              paddingVertical: 8,
              backgroundColor: c.white,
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
                style={[s.grow, s.center, { gap: 3, minHeight: 55 }]}
                onPress={() => {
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
                      backgroundColor: active ? c.mint : "transparent",
                    },
                    camera && {
                      marginTop: -20,
                      height: 54,
                      width: 54,
                      borderRadius: 28,
                      backgroundColor: c.gold,
                      borderWidth: 3,
                      borderColor: c.cream,
                    },
                  ]}
                >
                  <Icon
                    size={camera ? 26 : 22}
                    color={active || camera ? c.green : c.muted}
                    strokeWidth={active ? 2.8 : 2.2}
                  />
                </View>
                <T size={12} bold color={active ? c.green : c.muted}>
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
  const [fonts, fontError] = useFonts({ NunitoBody: Nunito_600SemiBold, NunitoBlack: Nunito_900Black });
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
    <SafeAreaProvider style={{ backgroundColor: "#E0EBE4" }}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.frame}>
        <KeyboardAvoidingView style={s.grow} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {fontError ? (
            <Text>Could not load the app fonts. Please reopen Prakriti.</Text>
          ) : !fonts || user === undefined ? (
            <Loading error={error} retry={restore} />
          ) : user ? (
            <Explorer key={user.id} user={user} exit={() => setUser(null)} />
          ) : (
            <Auth enter={setUser} />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  frame: { flex: 1, width: "100%", maxWidth: 560, alignSelf: "center", backgroundColor: c.cream },
});
