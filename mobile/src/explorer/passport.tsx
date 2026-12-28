import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { api } from "../api";
import { kindsSeen, openBook, type FieldBook } from "../games/outing";
import type { Progress } from "../games/campaign";
import { c, s, T } from "../ui";
import {
  badges,
  blank,
  collect,
  readPassport,
  riverBadges,
  walkBadges,
  type Avatar,
  type Badge,
  type Passport,
} from "./rewards";
import { feedback, Motion, useMotion } from "./motion";
import { Patch } from "./art";

type Award = NonNullable<ReturnType<typeof collect>>;
type State = { book: Passport; notice?: Award; ready: boolean; readError: boolean };
type Action =
  | { type: "load"; book: Passport; error: boolean }
  | { type: "collect"; ids: Badge[]; notify: boolean }
  | { type: "avatar"; avatar: Avatar }
  | { type: "dismiss" };
function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "load": {
      const book = collect(action.book, state.book.earned)?.passport ?? action.book;
      return { ...state, ready: true, readError: action.error, book };
    }
    case "avatar":
      return { ...state, book: { ...state.book, avatar: action.avatar } };
    case "dismiss":
      return { ...state, notice: undefined };
    case "collect": {
      const award = collect(state.book, action.ids);
      if (!award) return state;
      return { ...state, book: award.passport, notice: action.notify && state.ready ? award : state.notice };
    }
  }
}
type Context = Passport & {
  ready: boolean;
  quizNotice?: Award;
  error: string;
  setAvatar: (avatar: Avatar) => void;
  award: (ids: Badge[], notify?: boolean) => void;
};
const Data = createContext<Context | null>(null);
export function usePassport() {
  const value = useContext(Data);
  if (!value) throw new Error("Missing explorer passport");
  return value;
}
export const fromWalk = (book: FieldBook) =>
  walkBadges(kindsSeen(book).size, book.seen.length, book.favorite);
export function PassportProvider({ user, children }: { user: string; children: ReactNode }) {
  const storage = "prakriti:explorer:v1:" + user;
  const [state, dispatch] = useReducer(reduce, { book: blank, ready: false, readError: false });
  const [writeError, fail] = useState(false);
  const [missing, partial] = useState(false);
  const award = useCallback((ids: Badge[], notify = true) => {
    if (ids.length) dispatch({ type: "collect", ids, notify });
  }, []);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(storage).then(
      (raw) => {
        if (live) dispatch({ type: "load", book: readPassport(raw), error: false });
      },
      () => {
        if (live) dispatch({ type: "load", book: blank, error: true });
      },
    );
    // The home screen already reads the journal and quiz history.
    const unavailable = () => {
      if (live) partial(true);
    };
    AsyncStorage.getItem("prakriti:outing:v1:" + user)
      .then((raw) => {
        if (live) award(fromWalk(openBook(raw)), false);
      })
      .catch(unavailable);
    api<Progress>("ganga")
      .then((save) => {
        if (live) award(riverBadges(save.projects), false);
      })
      .catch(unavailable);
    return () => {
      live = false;
    };
  }, [storage, user, award]);
  useEffect(() => {
    if (!state.ready || state.readError) return;
    const raw = JSON.stringify(state.book);
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(storage, raw))
      .then(
        () => fail(false),
        () => fail(true),
      );
  }, [state.book, state.ready, state.readError, storage]);
  const current = state.notice;
  useEffect(() => {
    if (!current) return;
    feedback("award");
    const id = setTimeout(() => dispatch({ type: "dismiss" }), 3400);
    return () => clearTimeout(id);
  }, [current]);
  const error =
    state.readError || writeError
      ? "Couldn’t save this collection. Changes may only last for this session."
      : missing
        ? "Some game saves couldn’t be checked. Open the games to refresh your badges."
        : "";
  // The quiz result has its own illustrated space for the new badge.
  const quizNotice = current?.fresh.includes("leaf") ? current : undefined;
  const value = useMemo<Context>(
    () => ({
      ...state.book,
      ready: state.ready,
      quizNotice,
      error,
      award,
      setAvatar: (avatar) => dispatch({ type: "avatar", avatar }),
    }),
    [state.book, state.ready, error, award, quizNotice],
  );
  return (
    <Data.Provider value={value}>
      <View style={s.grow} onTouchStart={current ? () => dispatch({ type: "dismiss" }) : undefined}>
        {children}
        {current && !quizNotice && (
          <View
            pointerEvents="none"
            style={{ position: "absolute", top: 66, left: 12, right: 12, alignItems: "center" }}
          >
            <AwardNotice key={current.fresh[0]} award={current} />
          </View>
        )}
      </View>
    </Data.Provider>
  );
}
export function AwardNotice({ award }: { award: Award }) {
  const { fresh, promotion } = award;
  const motion = useMotion();
  const stamp = useSharedValue(motion ? 0 : 1);
  const title = promotion
    ? "Level " + promotion.number + " · " + promotion.name
    : fresh.length === 1
      ? "Badge earned"
      : "Badges earned";
  const names = fresh.map((id) => badges[id][0]).join(" · ");
  useEffect(() => {
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(title + ". " + names);
  }, [title, names]);
  useEffect(() => {
    stamp.value = motion
      ? withSequence(
          withTiming(1.09, { duration: 270, easing: Easing.out(Easing.cubic) }),
          withTiming(1, { duration: 150 }),
        )
      : 1;
  }, [motion, stamp]);
  const press = useAnimatedStyle(() => ({
    transform: [{ scale: 0.62 + stamp.value * 0.38 }, { rotate: (stamp.value - 1) * 24 + "deg" }],
  }));
  return (
    <Motion
      style={[
        s.row,
        {
          width: "100%",
          maxWidth: 390,
          padding: 9,
          borderRadius: 18,
          backgroundColor: c.forest,
          borderWidth: 2,
          borderColor: c.gold,
        },
      ]}
    >
      <Animated.View style={[s.row, press, { gap: 0 }]}>
        {fresh.map((id, i) => (
          <View key={id} style={{ marginLeft: i ? -14 : 0 }}>
            <Patch id={id} size={fresh.length > 2 ? 44 : 56} />
          </View>
        ))}
      </Animated.View>
      <View
        style={s.grow}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={title + ". " + names}
      >
        <T color={c.gold} bold size={15}>
          {title}
        </T>
        <T color={c.cream} bold size={17}>
          {names}
        </T>
      </View>
    </Motion>
  );
}
