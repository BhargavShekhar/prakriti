import { useState } from "react";
import { View } from "react-native";
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Heart,
  Leaf,
  LogOut,
  MapPinned,
  NotebookPen,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react-native";
import { login, logout, type Student, type CheckIn, type Go, type Screen, useData } from "./api";
import { Btn, ErrorText, Field, Hint, Page, T, Tap, Title, c, s, useAction } from "./ui";
import { Forest } from "./Forest";

export function Auth({ enter }: { enter: (u: Student) => void }) {
  const [create, setCreate] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [show, setShow] = useState(false);
  const action = useAction();
  function submit() {
    action.run(async () => {
      if (!username.trim() || !password) throw new Error("Add a username and password.");
      if (create) {
        if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim()))
          throw new Error("Use 3–24 letters, numbers or underscores for your username.");
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        if (!name.trim() || !school.trim() || !grade.trim())
          throw new Error("Fill in your first name, school or group, and class.");
      }
      enter(await login(username.trim(), password, create ? { name, school, grade } : undefined));
    });
  }
  return (
    <Page>
      <View style={[s.row, s.center, { paddingTop: 6, gap: 6 }]}>
        <Leaf color={c.green} fill="#ABE070" size={30} />
        <T size={27} bold>
          Prakriti
        </T>
      </View>
      {!create && <Forest />}
      <View style={{ gap: 4 }}>
        <Title>{create ? "Join the explorers" : "Welcome, explorer!"}</Title>
        <Hint>
          {create
            ? "No email needed. Pick a fun username for the leaderboard. Keep your real name out of it."
            : "Find something wild. Start your nature journal."}
        </Hint>
      </View>
      <View style={s.group}>
        <Field
          label={create ? "Username" : "Username or email"}
          value={username}
          onChangeText={setUsername}
          placeholder="river_owl"
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="username"
        />
        {create && (
          <>
            <View style={[s.card, { padding: 14, backgroundColor: c.mint }]}>
              <Hint>Researchers can see these details. Other explorers can’t.</Hint>
              <Field label="First name" value={name} onChangeText={setName} maxLength={60} />
              <Field label="School or group" value={school} onChangeText={setSchool} maxLength={100} />
              <Field label="Class" value={grade} onChangeText={setGrade} placeholder="5B" maxLength={20} />
            </View>
          </>
        )}
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!show}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={create ? "new-password" : "current-password"}
          placeholder={create ? "8 or more characters" : "Your password"}
          onSubmitEditing={submit}
        />
        <Tap style={{ alignSelf: "flex-end", paddingVertical: 6 }} onPress={() => setShow(!show)}>
          <T color={c.green} size={14} bold>
            {show ? "Hide" : "Show"} password
          </T>
        </Tap>
        <ErrorText message={action.error} />
        <Btn
          title={create ? "Create account" : "Sign in"}
          icon={ArrowRight}
          busy={action.busy}
          onPress={submit}
        />
        <Btn
          title={create ? "I already have an account" : "Create a student account"}
          tone="mint"
          disabled={action.busy}
          onPress={() => {
            setCreate(!create);
            setShow(false);
            setPassword("");
            action.clear();
          }}
        />
      </View>
    </Page>
  );
}

export function Account({ user, exit }: { user: Student; exit: () => void }) {
  const action = useAction();
  return (
    <Page>
      <Title>My account</Title>
      <View style={s.card}>
        <T size={22} bold>
          {user.name}
        </T>
        {user.username && <T>@{user.username}</T>}
        {user.school && (
          <T>
            {user.school} · Class {user.grade}
          </T>
        )}
        <Hint>
          Researchers can see your profile and your finds. Only add a location if you’re at the spot and have
          permission.
        </Hint>
      </View>
      <ErrorText message={action.error} />
      <Btn
        title="Sign out"
        icon={LogOut}
        busy={action.busy}
        onPress={() =>
          action.run(async () => {
            await logout();
            exit();
          })
        }
      />
    </Page>
  );
}

const activities: [Screen, string, string, LucideIcon, string][] = [
  ["Quizzes", "Nature quizzes", "Play and earn points", Sparkles, "#FFEAC0"],
  ["Map", "Discovery map", "See shared finds", MapPinned, "#CDEDE6"],
  ["Journal", "My journal", "Revisit your photos", NotebookPen, "#DCE9FF"],
  ["Ranks", "Leaderboard", "See your quiz scores", Trophy, "#FFE0CC"],
];
export function Home({ user, go }: { user: Student; go: Go }) {
  const check = useData<CheckIn>("check-in");
  return (
    <Page>
      <View>
        <Title>Hi, {user.name.split(" ")[0]}!</Title>
        <Hint>What will you spot today?</Hint>
      </View>
      <View
        style={{
          borderRadius: 30,
          overflow: "hidden",
          minHeight: 207,
          justifyContent: "center",
          padding: 18,
        }}
      >
        <Forest side />
        <View style={{ width: "55%", gap: 12, alignItems: "flex-start", paddingBottom: 18 }}>
          <T size={24} bold>
            Capture a{"\n"}wild find
          </T>
          <Btn title="Add photo" tone="gold" icon={Camera} onPress={() => go("Observe")} />
        </View>
      </View>
      {check.data?.status === "PENDING" && check.data.questions.length > 0 && (
        <Tap style={[s.row, s.card, { backgroundColor: c.mint, padding: 15 }]} onPress={() => go("Check-in")}>
          <Heart color={c.green} size={26} />
          <View style={s.grow}>
            <T bold>Nature check-in</T>
            <Hint>Tell us how you feel</Hint>
          </View>
          <ChevronRight color={c.green} />
        </Tap>
      )}
      {check.error && <Btn title="Retry check-in" onPress={check.retry} tone="mint" />}
      <T size={21} bold>
        Keep exploring
      </T>
      <View style={[s.wrap, { justifyContent: "space-between", rowGap: 12 }]}>
        {activities.map(([screen, title, caption, Icon, bg]) => (
          <Tap
            key={screen}
            style={[s.card, { width: "48%", gap: 3, padding: 12, borderRadius: 21 }]}
            onPress={() => go(screen)}
          >
            <View style={[s.row, { justifyContent: "space-between", marginBottom: 6 }]}>
              <View style={[s.center, { backgroundColor: bg, height: 42, width: 42, borderRadius: 16 }]}>
                <Icon size={25} color={c.ink} />
              </View>
              <ChevronRight size={18} color={c.muted} />
            </View>
            <T size={17} bold>
              {title}
            </T>
            <Hint>{caption}</Hint>
          </Tap>
        ))}
      </View>
    </Page>
  );
}
