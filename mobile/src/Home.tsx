import { useState } from "react";
import { Image, View, useWindowDimensions } from "react-native";
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Heart,
  Leaf,
  LogOut,
  BookOpen,
  Sparkles,
  Trophy,
  Waves,
  type LucideIcon,
} from "lucide-react-native";
import { login, logout, type Student, type CheckIn, type Go, type Screen, useData } from "./api";
import { Btn, ErrorText, Field, Hint, Motion, Page, T, Tap, Title, c, s, useAction } from "./ui";
import { Forest } from "./Forest";

export function Auth({ enter }: { enter: (u: Student) => void }) {
  const bannerHeight = Math.round((Math.min(useWindowDimensions().width, 560) - 40) / 1.65);
  const [create, setCreate] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [show, setShow] = useState(false);
  const action = useAction();
  const [submitted, setSubmitted] = useState(false);
  const errors = {
    user: !username.trim()
      ? create
        ? "Choose a username."
        : "Enter your username or email."
      : create && !/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())
        ? "Use 3–24 letters, numbers or underscores."
        : "",
    name: create && !name.trim() ? "Add your first name." : "",
    school: create && !school.trim() ? "Add your school or group." : "",
    grade: create && !grade.trim() ? "Add your class." : "",
    password: !password
      ? "Enter a password."
      : create && password.length < 8
        ? "Use at least 8 characters."
        : "",
  };
  function submit() {
    setSubmitted(true);
    action.clear();
    if (Object.values(errors).some(Boolean)) return;
    action.run(async () => {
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
      {!create && (
        <Motion>
          <Image
            source={require("../assets/valley.jpg")}
            style={{ width: "100%", height: bannerHeight, borderRadius: 26 }}
            accessibilityLabel="A red panda carrying a camera by a mountain river"
          />
        </Motion>
      )}
      <Motion key={String(create)} style={{ gap: 4 }}>
        <Title>{create ? "Join the explorers" : "Welcome, explorer!"}</Title>
        <Hint>
          {create
            ? "No email needed. Pick a fun username for the leaderboard. Keep your real name out of it."
            : "Find something wild. Start your nature journal."}
        </Hint>
      </Motion>
      <View style={s.group}>
        <Field
          label={create ? "Username" : "Username or email"}
          error={submitted ? errors.user : ""}
          value={username}
          onChangeText={setUsername}
          placeholder="river_owl"
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="username"
        />
        {create && (
          <>
            {(!submitted || !errors.user) && <Hint>Use 3–24 letters, numbers or underscores.</Hint>}
            <View style={[s.card, { padding: 14, backgroundColor: c.mint }]}>
              <Hint>Researchers can see these details. Other explorers can’t.</Hint>
              <Field
                label="First name"
                error={submitted ? errors.name : ""}
                value={name}
                onChangeText={setName}
                maxLength={60}
              />
              <Field
                label="School or group"
                error={submitted ? errors.school : ""}
                value={school}
                onChangeText={setSchool}
                maxLength={100}
              />
              <Field
                label="Class"
                error={submitted ? errors.grade : ""}
                value={grade}
                onChangeText={setGrade}
                placeholder="5B"
                maxLength={20}
              />
            </View>
          </>
        )}
        <Field
          label="Password"
          error={submitted ? errors.password : ""}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!show}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={create ? "new-password" : "current-password"}
          placeholder={create ? "8 or more characters" : "Your password"}
          onSubmitEditing={submit}
        />
        <Tap
          style={{ alignSelf: "flex-end", minHeight: 44, justifyContent: "center" }}
          onPress={() => setShow(!show)}
        >
          <T color={c.green} size={14} bold>
            {show ? "Hide" : "Show"} password
          </T>
        </Tap>
        {create && <Hint>Keep your login safe. Student passwords can’t be reset.</Hint>}
        <ErrorText
          message={
            submitted && Object.values(errors).some(Boolean)
              ? "Check the highlighted fields above."
              : action.error
          }
        />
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
            setSubmitted(false);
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

export function Account({ user, exit, draft }: { draft: boolean; user: Student; exit: () => void }) {
  const action = useAction();
  const [confirmed, confirm] = useState(false);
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
      {draft && <Hint>Signing out will discard your unfinished discovery.</Hint>}
      <ErrorText message={action.error} />
      <Btn
        title={draft && confirmed ? "Discard draft and sign out" : "Sign out"}
        icon={LogOut}
        busy={action.busy}
        onPress={() =>
          draft && !confirmed
            ? confirm(true)
            : action.run(async () => {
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
  ["Ranks", "Leaderboard", "See your quiz scores", Trophy, "#FFE0CC"],
];
export function Home({ user, go, draft }: { user: Student; go: Go; draft: boolean }) {
  const small = useWindowDimensions().width < 360;
  const check = useData<CheckIn>("check-in");
  const entries = useData<{ id: string; imageUrl: string }[]>("observations");
  const packs = useData<unknown[]>("packs");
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
        <View style={{ width: small ? "64%" : "55%", gap: 12, alignItems: "flex-start", paddingBottom: 18 }}>
          <T size={small ? 21 : 24} bold>
            {draft ? "Your discovery" : "Capture a\nwild find"}
          </T>
          {packs.data?.length === 0 ? (
            <T size={14}>Ask your teacher for a nature pack first.</T>
          ) : (
            <Btn
              title={draft ? "Continue discovery" : "Add photo"}
              tone="gold"
              icon={small || draft ? undefined : Camera}
              onPress={() => go("Observe")}
            />
          )}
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
      <Tap style={[s.row, s.card, { backgroundColor: c.blue, padding: 15 }]} onPress={() => go("Ganga")}>
        <Waves size={27} color="#11687A" />
        <View style={s.grow}>
          <T bold size={19}>Save the Ganga</T>
          <Hint>Clean the river in 8 missions</Hint>
        </View>
        <ChevronRight color={c.green} />
      </Tap>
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
      <Tap style={[s.card, { gap: 10 }]} onPress={() => go("Journal")}>
        <View style={s.row}>
          <BookOpen size={24} color={c.green} />
          <View style={s.grow}>
            <T bold size={19}>
              My journal
            </T>
          </View>
          <ChevronRight size={20} color={c.muted} />
        </View>
        {entries.data?.length ? (
          <View style={s.row}>
            {entries.data.slice(0, 3).map((item) => (
              <Image
                key={item.id}
                source={{ uri: item.imageUrl }}
                style={{ flex: 1, height: 94, borderRadius: 14, backgroundColor: c.mint }}
              />
            ))}
          </View>
        ) : (
          <Hint>
            {entries.data ? "Your first discovery will appear here." : "Revisit your photos and field notes."}
          </Hint>
        )}
      </Tap>
    </Page>
  );
}
