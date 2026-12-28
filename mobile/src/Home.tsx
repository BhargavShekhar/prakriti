import { Collection, CollectionLink } from "./explorer/Collection";
import { usePassport } from "./explorer/passport";
import { useEffect, useState } from "react";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { Image, View, useWindowDimensions } from "react-native";
import { ArrowRight, Camera, ChevronRight, Heart, Leaf, LogOut } from "lucide-react-native";
import { login, logout, type Student, type CheckIn, type Go, useData } from "./api";
import { Btn, ErrorText, Field, Hint, Motion, Page, T, Tap, Title, c, s, useAction } from "./ui";
import { type Entry, discoveryLabel } from "./Observe";
import { QuizList } from "./Quiz";
import { Games } from "./games/shared";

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
      <Collection name={user.name} />
      <Title>My account</Title>
      <View style={s.card}>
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

export function Home({
  user,
  go,
  draft,
  open,
  viewPhoto,
}: {
  viewPhoto: (id: string) => void;
  open: (id: string) => void;
  user: Student;
  go: Go;
  draft: boolean;
}) {
  const width = Math.min(560, useWindowDimensions().width);
  const small = width < 380;
  const check = useData<CheckIn>("check-in");
  const entries = useData<Entry[]>("observations");
  const { award } = usePassport();
  useEffect(() => {
    if (entries.data?.length) award(["lens"], false);
  }, [entries.data, award]);
  const packs = useData<unknown[]>("packs");
  return (
    <Page>
      <View
        style={{
          marginTop: -10,
          marginHorizontal: -20,
          overflow: "hidden",
          minHeight: 210,
          justifyContent: "center",
          padding: 18,
          backgroundColor: "#eff9e6",
        }}
      >
        <Image
          source={require("../assets/games/river.jpg")}
          style={{
            position: "absolute",
            right: -width * 0.025,
            width: Math.max(width * 1.3, 525),
            height: "100%",
            top: 0,
          }}
          resizeMode="cover"
        />
        <Svg
          pointerEvents="none"
          style={{ position: "absolute", left: 0, top: 0 }}
          width="100%"
          height="100%"
        >
          <Defs>
            <LinearGradient id="paper" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#eff9e6" />
              <Stop offset="40%" stopColor="#eff9e6" stopOpacity={0.9} />
              <Stop offset="64%" stopColor="#eff9e6" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#paper)" />
        </Svg>
        <View style={{ width: "56%", alignItems: "flex-start", gap: 8 }}>
          <Title>Hi, {user.name.split(" ")[0]}!</Title>
          <T size={15}>What will you spot today?</T>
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
      <CollectionLink open={() => go("Account")} />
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
      <Games go={go} />
      <QuizList inline go={go} open={open} />
      <Tap style={[s.row, { minHeight: 48 }]} onPress={() => go("Journal")}>
        <View style={s.grow}>
          <Title>My journal</Title>
        </View>
        <T color={c.green} bold>
          Open journal
        </T>
        <ChevronRight size={18} color={c.green} />
      </Tap>
      {entries.error ? (
        <Btn title="Retry journal" onPress={entries.retry} tone="mint" />
      ) : entries.data?.length ? (
        <View style={[s.wrap, { justifyContent: "space-between" }]}>
          {entries.data.slice(0, 4).map((item) => (
            <Tap
              key={item.id}
              label={"Open journal photo. " + discoveryLabel(item)}
              onPress={() => viewPhoto(item.id)}
              style={{ width: "48%", gap: 5 }}
            >
              <Image
                source={{ uri: item.imageUrl }}
                style={{ width: "100%", height: 110, borderRadius: 10 }}
              />
              <T bold size={14}>
                {discoveryLabel(item)}
              </T>
            </Tap>
          ))}
        </View>
      ) : (
        <Hint>{entries.data ? "Your first discovery will appear here." : "Opening your journal…"}</Hint>
      )}
    </Page>
  );
}
