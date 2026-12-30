import Svg, { Rect, Path, Ellipse, Polyline, Text as MapText, Circle } from "react-native-svg";
import { fromWalk, usePassport } from "../explorer/passport";
import { Trail, feedback } from "../explorer/motion";
import { type ReactNode, useContext, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Platform,
  Image,
  Pressable,
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  X,
  BookOpen,
  MessageCircle,
  Pause,
  Star,
  Check,
  Flame,
  Volume2,
  Footprints,
} from "lucide-react-native";
import { T, Tap, c, s, Title, Hint, Btn, Loading, useMotion } from "../ui";
import { GameCover } from "./game-cover";
import { GuideActor, Portrait, ValleySubject, TrailLife } from "./valley-art";
import { GameBar, GameDisplay, Tool, Live, useSound, useActive, useBack } from "./shared";
import {
  villagers,resident,mapStops,objective,panels,friends,lanternReady,meetGuide,recordSighting,welcome,finale,panelNote,
  riverLine,
  regions,
  trees,
  trails,
  stream,
  bridges,
  approach,
  story,
  campStory,
  guides,
  guideFacing,
  destinations,
  stops as points,
  nearbyStop,
  discoveries,
  distance,
  freshBook,
  kinds,
  kindsSeen,
  blockedHint,
  clearLine,
  land,
  onBridge,
  openBook,
  walkPath,
  type FieldBook,
  type Point,
} from "./outing";

type Scene =
  | "lantern" | "story"
  | "chat"
  | "welcome"
  | "walk"
  | "book"
  | "pause"
  | "reset"
  | "question"
  | "answer"
  | "share"
  | "goodnight";
const fire = destinations.length;
const label = (i: number) => (i === fire ? "Campfire" : destinations[i].name);
const calls = ["magpie", "plant", "goral", "kingfisher", "plant", "marmot"] as const;

export function Echoes({ user, exit }: { user: string; exit: () => void }) {
  const storage = "prakriti:outing:v1:" + user;
  const [initial, load] = useState<FieldBook>();
  const [error, fail] = useState("");
  useEffect(() => {
    if (initial) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      exit();
      return true;
    });
    return () => sub.remove();
  }, [initial, exit]);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(storage).then(
      (value) => {
        if (live) load(openBook(value));
      },
      () => {
        if (live) fail("Couldn’t open your field guide.");
      },
    );
    return () => {
      live = false;
    };
  }, [storage, attempt]);
  if (!initial)
    return (
      <>
        <Tool title="All games" onPress={exit} />
        {!error ? (
          <GameCover />
        ) : (
          <Loading
            error={error}
            retry={() => {
              fail("");
              retry(attempt + 1);
            }}
          />
        )}
      </>
    );
  return <Outing key={storage} storage={storage} initial={initial} exit={exit} />;
}

function Outing({ initial, storage, exit }: { initial: FieldBook; storage: string; exit: () => void }) {
  const { award } = usePassport();
  useEffect(() => award(fromWalk(initial), false), [initial, award]);
  const [book, setBook] = useState(initial);
  const [neighbours]=useState(()=>villagers.map((_,i)=>resident(i)));
  const [scene, show] = useState<Scene>(book.started ? "walk" : "welcome");
  const [index, select] = useState(0);
  const [correct, mark] = useState(true);
  const [message, say] = useState("");
  const [failed, fail] = useState(false);
  const [trip, travel] = useState<{ path: Point[]; stop?: number }>();
  const active = useActive(),
    motion = useMotion();
  const sound = useSound("wind", book.muted, active);
  const [pose, paint] = useState({ pos: book.pos, row: 0, frame: 0, mirror: false });
  const here = useRef(book.pos);
  const serial = useRef(0);
  const item = discoveries[index];
  const guide = guides[index - discoveries.length];
  const [topic, choose] = useState<number | null>(null);
  const found = kindsSeen(book),
    ready = found.size === 3;
  const near = nearbyStop(pose.pos);
  const panel = scene === "book" || scene === "pause" || scene === "reset";
  function save(patch: Partial<FieldBook> = {}) {
    const next = { ...book, pos: here.current, ...patch };
    if (next.seen.length > book.seen.length && kindsSeen(next).size < 3) feedback("step");
    setBook(next);
    const n = ++serial.current;
    AsyncStorage.setItem(storage, JSON.stringify(next)).then(
      () => {
        award(fromWalk(next));
        if (n === serial.current) fail(false);
      },
      () => {
        if (n === serial.current) fail(true);
      },
    );
  }
  function open(view: Scene, patch: Partial<FieldBook> = {}) {
    travel(undefined);
    say("");
    show(view);
    save(patch);
    paint((p) => ({ ...p, frame: 0 }));
  }
  function walk() {
    sound.play("reply");
    open("walk", { started: true });
  }
  function skip() {
    if(scene==="question") open("walk",{...recordSighting(book,index),started:true});
    else walk();
  }
  function back() {
    if (scene === "reset") open("pause");
    else if (scene === "walk" || scene === "welcome") {
      save();
      exit();
    } else skip();
  }
  useBack(back);
  function visit(i: number) {
    paint((p) => ({ ...p, row: 2, mirror: points[i][0] < here.current[0] }));
    if (i === fire) {
      sound.play("fire");
      open("share", { started: true });
      return;
    }
    if (i >= discoveries.length) {
      sound.play("reply");
      select(i);
      choose(null);
      open("chat", { ...meetGuide({...book,pos:here.current},i), started: true });
      return;
    }
    sound.play(calls[i] ?? "reply");
    select(i);
    mark(true);
    open(book.seen.includes(i) ? "answer" : "question", { started: true });
  }
  function move(to: Point, stop?: number) {
    const path = walkPath(here.current, to);
    if (!path.length) {
      if (trip) open("walk");
      feedback("step");
      say(blockedHint(to));
      return;
    }
    if (stop !== undefined && distance(here.current, to) < 0.01) {
      visit(stop);
      return;
    }
    sound.play("reply");
    say("");
    show("walk");
    travel({ path, stop });
  }
  function go(i: number) {
    move(approach(points[i]), i);
  }
  // Path vertices are in the web meadow's world coordinates. Step by distance,
  // so a slower display never cuts the corner through the stream.
  useEffect(() => {
    if (!active) {
      if (trip) save();
      return;
    }
    if (!trip) return;
    const { stop } = trip;
    const path = walkPath(here.current, trip.path[trip.path.length - 1]);
    if (!path.length) {
      travel(undefined);
      say("Try stepping back onto the path.");
      return;
    }
    let id = 0,
      last = performance.now(),
      at = 0,
      speed = 0,
      stride = 0;
    function tick(now: number) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const from = here.current,
        to = path[at],
        len = distance(from, to);
      const dx = (to[0] - from[0]) / (len || 1),
        dz = (to[1] - from[1]) / (len || 1);
      speed += Math.max(-dt * 15, Math.min(dt * 10, Math.min(5.8, Math.sqrt(25 * len)) - speed));
      const step = Math.min(len, dt * speed);
      let pos: Point = [from[0] + step * dx, from[1] + step * dz];
      if (!motion) {
        pos = path[path.length - 1];
        at = path.length;
      } else if (len - step < 0.035) {
        pos = to;
        at++;
      }
      if (motion ? !clearLine(from, pos) : !land(...pos)) {
        travel(undefined);
        say(blockedHint(pos));
        return;
      }
      here.current = pos;
      const prev = stride;
      stride += step * 3.68;
      if (Math.floor(stride / Math.PI) !== Math.floor(prev / Math.PI)) sound.play("step");
      const done = at === path.length;
      paint({
        pos,
        row: Math.abs(dx) > 0.58 ? 2 : dz < -0.45 ? 1 : 0,
        frame: done ? 0 : Math.floor((stride * 4) / Math.PI) % 8,
        mirror: dx < 0,
      });
      if (!done) id = requestAnimationFrame(tick);
      else if (stop !== undefined) visit(stop);
      else {
        travel(undefined);
        save({ started: true });
      }
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [trip, active, motion, book.muted]);
  useEffect(() => {
    if (!active || scene !== "walk" || book.muted) return;
    const timer = setInterval(() => sound.play(here.current[0] > 3 ? "kingfisher" : "magpie"), 15000);
    return () => clearInterval(timer);
  }, [active, scene, book.muted]);
  const { fullscreen } = useContext(GameDisplay);
  const { height, width, fontScale } = useWindowDimensions();
  const talking = !panel && scene !== "walk";
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [scene]);
  const reading = scene === "question" || scene === "answer" || scene === "goodnight";
  const goal=objective(book);
  const night = scene==="lantern" || scene === "share" || scene === "goodnight";
  const current = scene === "goodnight" ? book.favorite! : index;
  return (
    <>
      <GameBar
        back={() => {
          save();
          exit();
        }}
        muted={book.muted}
        failed={sound.failed}
        toggle={() => {
          const muted = !book.muted && !sound.failed;
          save({ muted });
          if (!muted) sound.play("magpie", true);
        }}
      >
        <Tool
          dark
          compact={fullscreen || width < 370 || fontScale > 1.15}
          title="Field guide"
          icon={BookOpen}
          onPress={() => open("book")}
        />
        <Tool dark compact title="Pause" icon={Pause} onPress={() => open("pause")} />
      </GameBar>
      {failed && <Tool title="Couldn’t save · Retry" onPress={() => save()} />}
      <Trail
        fraction={book.seen.length / discoveries.length}
        label="Mountain sightings"
        count={discoveries.length}
      />
      <ScrollView
        ref={scroll}
        scrollEnabled={!talking}
        contentContainerStyle={talking ? { flex: 1 } : { flexGrow: 1, paddingBottom: fullscreen ? 0 : 16 }}
        keyboardShouldPersistTaps="handled"
      >
        {!talking && (!fullscreen || scene === "walk") && (
          <View style={[s.wrap, { justifyContent: "space-evenly", paddingVertical: fullscreen ? 4 : 9 }]}>
            {kinds.map((k) => (
              <View
                key={k}
                style={[s.row, { gap: 3 }]}
                accessible
                accessibilityLabel={k + (found.has(k) ? ", seen" : ", still to find")}
              >
                {found.has(k) && <Check size={18} color={c.green} />}
                <T bold size={15} color={found.has(k) ? c.green : c.muted}>
                  {k}
                </T>
              </View>
            ))}
          </View>
        )}
        {!panel && (
          <Meadow neighbours={neighbours} moving={!!trip}
            fill={fullscreen || talking}
            height={talking ? 0 : fullscreen ? 140 : Math.max(320, Math.min(height - 285, 575))}
            pose={pose}
            watching={
              scene === "chat" || scene === "question" || scene === "answer"
                ? points[index]
                : night
                  ? points[fire]
                  : undefined
            }
            book={book}
            night={night}
            walking={scene === "walk"}
            go={go}
            move={move}
            target={trip?.path.at(-1)}
            storyScreen={scene === "story"}
            skip={skip}
          >
            {talking && (
              <View key={scene} style={{ gap: 10 }}>
                {scene === "story" && <Prologue walk={walk} />}
                {scene === "welcome" && (
                  <>
                    <Title>Echoes of the Mountains</Title>
                    <T bold>Whisperveil Valley</T>
                    <Live>
                      {"Meera · "+welcome}
                    </Live>
                    <Btn title="Read story" tone="mint" onPress={() => open("story")} />
                    <Btn title="Let’s explore" onPress={walk} />
                  </>
                )}
                {scene === "chat" && (
                  <>
                    <View style={s.row}>
                      <GuideActor row={index - discoveries.length} height={70} />
                      <View style={s.grow}>
                        <Title>{guide.name}</Title>
                        <Hint>{guide.role}</Hint>
                      </View>
                    </View>
                    <Live>{topic === null ? panelNote(book,index-discoveries.length) : guide.topics[topic].reply}</Live>
                    {topic === null ? (
                      guide.topics.map((entry, i) => (
                        <Btn key={i} title={entry.question} tone="white" onPress={() => choose(i)} />
                      ))
                    ) : (
                      <>
                        <Btn title="Follow the trail" onPress={() => go(guide.topics[topic].stop)} />
                        <Btn title="Ask again" tone="mint" onPress={() => choose(null)} />
                      </>
                    )}
                    <Btn title="Keep exploring" tone="white" onPress={walk} />
                  </>
                )}
                {reading && (
                  <>
                    <View style={s.row}>
                      <Portrait index={current} width={64} height={72} />
                      <View style={s.grow}>
                        <Title>{scene === "goodnight" ? "Our field page" : item.name}</Title>
                        <Hint>{night ? "Evening at camp" : item.kind}</Hint>
                      </View>
                    </View>
                    <Live>
                      {scene === "goodnight"
                        ? "Asha · I’ll share the " +
                          discoveries[current].name.toLowerCase() +
                          " with our class. " +
                          discoveries[current].response
                        : "Meera · " +
                          (scene === "question"
                            ? item.ask
                            : (correct ? "" : "Let’s look again. ") + item.fact)}
                    </Live>
                    {scene === "question" ? (
                      <>
                        {item.replies.map((text, i) => (
                          <Btn
                            key={text}
                            title={text}
                            tone="white"
                            onPress={() => {
                              mark(i === item.answer);
                              sound.play("shutter");
                              open("answer",recordSighting(book,index));
                            }}
                          />
                        ))}
                        {calls[index] && item.kind !== "Plant" && !book.muted && (
                          <Tool
                            title="Hear call again"
                            icon={Volume2}
                            onPress={() => sound.play(calls[index])}
                          />
                        )}
                      </>
                    ) : (
                      scene === "answer" && (
                        <>
                          <T bold>Asha · {item.response}</T>
                          {book.companion===index && <Hint>Your new friend flies with you. You can change companions in the field guide.</Hint>}
                          {ready && book.favorite === null ? (
                            <Btn title="Walk to camp" onPress={() => go(fire)} />
                          ) : (
                            <Btn title="Keep exploring" onPress={walk} />
                          )}
                        </>
                      )
                    )}
                  </>
                )}
                {scene==="lantern" && <>
                   <View style={s.row}><Lantern/><View style={s.grow}><Hint>Story complete</Hint><Title>The lantern walk</Title></View></View>
                   <Live>{finale(book)}</Live>
                   <Btn title="Share a favourite" tone="gold" onPress={()=>open("share")}/>
                </>}
                {scene === "share" && (
                  <>
                    <Title>Around the fire</Title>
                    {!!campStory(book.seen) && <Live>{campStory(book.seen)}</Live>}
                    <Live>
                      {ready
                        ? "Meera · Which discovery would you tell the rest of the class about?"
                        : "Meera · The fire’s warm! We can stay here a while. Check your guide for what’s left to spot."}
                    </Live>
                    {lanternReady(book) && <Btn title={book.lit?"Replay lantern walk":"Light the lantern"} tone="gold" onPress={()=>{sound.play("reply");open("lantern",{lit:true})}}/>}
                    {ready &&
                      book.seen.map((i) => (
                        <Btn
                          key={i}
                          tone="white"
                          title={label(i)}
                          onPress={() => {
                            sound.play("reply");
                            open("goodnight", { favorite: i });
                          }}
                        />
                      ))}
                  </>
                )}
                {night && <Btn title="Back to the meadow" onPress={walk} />}
              </View>
            )}
          </Meadow>
        )}
        {!talking && (
          <View style={{ padding: fullscreen ? 10 : 16, gap: fullscreen ? 8 : 12 }}>
            {scene === "walk" && (
              <>
                {!!message && <Live>{message}</Live>}
                {!trip && goal && near===fire && <Btn title="Campfire" onPress={()=>go(fire)} tone="white"/>}
                {trip ? (
                  <Btn
                    title={
                      trip.stop === undefined ? "Stop walking" : "Walking to " + label(trip.stop) + " · Stop"
                    }
                    onPress={walk}
                    tone="mint"
                  />
                ) : goal ? (
                  <Tap label={goal.title} onPress={()=>go(goal.stop)} style={[s.row,{backgroundColor:c.forest,paddingHorizontal:14,paddingVertical:5,borderRadius:16}]}>
                  <Lantern/><View style={s.grow}><T size={12} color={c.gold} bold>{goal.chapter}</T><T color={c.white} bold>{goal.title}</T></View><Footprints color={c.gold} size={22}/></Tap>
                ) : ready && book.favorite === null && near < 0 ? (
                  <Btn title="Share at camp" icon={Flame} tone="gold" onPress={() => go(fire)} />
                ) : near >= 0 ? (
                  <Btn title={label(near)} onPress={() => go(near)} />
                ) : (
                  <Btn
                    title={
                      book.favorite !== null
                        ? "Explore freely · Open guide"
                        : book.seen.length
                          ? "Find a " + kinds.find((k) => !found.has(k))?.toLowerCase() + " · Open guide"
                          : "Tap a star or open the guide"
                    }
                    icon={Footprints}
                    onPress={() => open("book")}
                  />
                )}
                {!fullscreen && (
                  <Hint>
                    Whisperveil Valley · Tap dry ground to walk, a star to explore or a speech bubble to chat.
                  </Hint>
                )}
              </>
            )}
            {scene === "book" && (
              <>
                <Title>Asha’s field guide</Title>
                <Live>
                  {book.seen.length +
                    " of " +
                    discoveries.length +
                    " sightings. Choose any entry to walk there."}
                </Live>
                <Hint>Find one bird, one plant and one mammal to share a favourite at camp.</Hint>
                {book.favorite !== null && (
                  <T bold>My favourite was the {label(book.favorite).toLowerCase()}.</T>
                )}
                <Btn title="Back to the meadow" onPress={walk} tone="mint" />
                <View style={[s.card,{backgroundColor:"#fff1d1",gap:8}]}>
                  <View style={s.row}><Lantern/><View style={s.grow}><Hint>{goal?.chapter??"Story complete"}</Hint><Title>The Last Lantern</Title></View></View>
                  <T>{goal?.clue??"The lantern walk is safe. Visit camp to tell the story again."}</T>
                  <T bold>{panels(book).map((done,i)=>(done?"✓ ":"○ ")+["Forest","Sky","Shadows"][i]).join("   ")}</T>
                  {goal && <Btn title={goal.title} onPress={()=>go(goal.stop)}/>}
                  {!!friends(book).length && <><T bold>Trail companion</T>
                    {friends(book).map(i=><Tap key={i} label={"Fly with "+label(i)} selected={book.companion===i} style={[s.row,{minHeight:48}]} onPress={()=>save({companion:i})}><Portrait index={i} width={40} height={40}/><View style={s.grow}><T bold>Fly with {label(i)}</T></View>{book.companion===i && <Check size={20} color={c.green}/>}</Tap>)}
                    {book.companion!==null && <Btn title="Let companion rest" tone="white" onPress={()=>save({companion:null})}/>}</>}
                </View>
                <TrailMap book={book} go={go} />
                <View style={s.row}>
                  {guides.map((person, i) => (
                    <Tap
                      key={person.name}
                      style={[s.center, s.grow]}
                      label={"Talk to " + person.name}
                      onPress={() => go(discoveries.length + i)}
                    >
                      <Portrait index={discoveries.length + i} width={64} height={82} />
                      <T bold>{person.name}</T>
                      <Hint>{person.role}</Hint>
                    </Tap>
                  ))}
                </View>
                {discoveries.map((d, i) => (
                  <Tap
                    key={i}
                    onPress={() => go(i)}
                    style={[s.row, { paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line }]}
                  >
                    <Portrait index={i} width={68} height={86} />
                    <View style={s.grow}>
                      <Hint>
                        {d.kind}
                        {book.seen.includes(i) ? " · Seen" : ""}
                      </Hint>
                      <T bold>{d.name}</T>
                      {book.seen.includes(i) && <T>{d.fact}</T>}
                    </View>
                    <Footprints color={c.green} />
                  </Tap>
                ))}
                <Btn title="Walk to camp" icon={Flame} onPress={() => go(fire)} />
              </>
            )}
            {scene === "pause" && (
              <>
                <Title>Take a breather</Title>
                <T>
                  Tap the meadow to walk or choose a star to meet a species. The camera follows automatically.
                  Your field guide saves on this device.
                </T>
                <Btn title="Resume walk" onPress={walk} />
                <Btn title="Read story" tone="mint" onPress={() => open("story")} />
                <Btn title="Restart nature walk" tone="mint" onPress={() => open("reset")} />
              </>
            )}
            {scene === "reset" && (
              <>
                <Title>A fresh field page?</Title>
                <T>This clears your nature walk and field guide on this device.</T>
                <Btn
                  title="Start a fresh walk"
                  onPress={() => {
                    const next = { ...freshBook(), muted: book.muted };
                    here.current = next.pos;
                    paint({ pos: next.pos, row: 0, frame: 0, mirror: false });
                    open("welcome", next);
                  }}
                />
                <Btn title="Cancel" tone="mint" onPress={() => open("pause")} />
              </>
            )}
          </View>
        )}
      </ScrollView>
    </>
  );
}

function Lantern(){
 return <Svg width={32} height={44} viewBox="0 0 80 110">
 <Path d="M28 24C27 1 53 1 52 24M40 83V105" stroke="#9d4926" strokeWidth="4" fill="none"/>
 <Path d="M19 24H61Q85 53 61 82H19Q-5 53 19 24Z" fill="#f69729" stroke="#9d4926" strokeWidth="3"/>
 <Ellipse cx="40" cy="53" rx="23" ry="30" fill="#ffe17e"/>
 <Path d="M14 71L24 48L34 67L44 54L58 71L65 59L68 71L60 81H20Z M26 38Q37 35 41 42Q45 34 56 35L41 47Z" fill="#a84727"/>
 <Path d="M17 22H63M17 83H63" stroke="#7b3826" strokeWidth="8" strokeLinecap="round"/>
 <Path d="M40 89L34 107H46Z" fill="#d64d28"/></Svg>
}
function TrailMap({ book, go }: { book: FieldBook; go: (i: number) => void }) {
  const markers = mapStops(book);
  const [open, toggle] = useState(false);
  return (
    <>
      <Btn title={open ? "Hide trail map" : "Trail map"} onPress={() => toggle(!open)} tone="white" />
      {open && (
        <>
          <Hint>The purple dot is Asha. Tap a stop to walk there.</Hint>
          <View style={{ width: "100%", aspectRatio: 88 / 68 }}>
            <Svg width="100%" height="100%" viewBox="-44 -34 88 68">
              <Rect x={-44} y={-34} width={88} height={68} rx={3} fill="#dde6b9" />
              <Path d="M-44 -16L-38 -27L-34 -24L-28 -31L-19 -20L-15 -24L-9 -16Z" fill="#acb6a1" />
              <Ellipse cx={26} cy={-15} rx={17} ry={12} fill="#f2d196" />
              <Ellipse cx={-24} cy={23} rx={16} ry={8} fill="#c4dabf" />
              <Polyline points={riverLine} fill="none" stroke="#479ca0" strokeWidth={2.6} />
              {trails.map((t, i) => (
                <Polyline
                  key={i}
                  points={t.join(" ")}
                  stroke="#fff7dd"
                  strokeWidth={1.3}
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
              {bridges.map((z) => (
                <Rect key={z} x={stream(z) - 2.1} y={z - 0.85} width={4.2} height={1.7} fill="#a66c3a" />
              ))}
              {trees.map(([x, z, tile], i) => (
                <Path key={i} d={`M${x} ${z - 1.6}l-1 2h2Z`} fill={tile === 2 ? "#c57939" : "#699666"} />
              ))}
              {regions.map(([x, z, title]) => (
                <MapText
                  key={title}
                  textAnchor="middle"
                  fontSize={3.2}
                  fontWeight="bold"
                  fill="#334c37"
                  x={x}
                  y={z}
                >
                  {title}
                </MapText>
              ))}
              {markers.map(({ x, z, name, color }) => (
                <Circle key={name} cx={x} cy={z} r={2.1} stroke="#fffdf1" strokeWidth={0.65} fill={color} />
              ))}
              <Circle
                pointerEvents="none"
                cx={book.pos[0]}
                cy={book.pos[1]}
                r={1.45}
                stroke="#fffdf1"
                strokeWidth={0.65}
                fill="#8c315b"
              />
            </Svg>
            {markers.map(({ x, z, name }, i) => (
              <Tap
                key={name}
                label={"Walk to " + name + " on map"}
                onPress={() => go(i)}
                style={{
                  position: "absolute",
                  left: `${((x + 44) * 100) / 88}%`,
                  top: `${((z + 34) * 100) / 68}%`,
                  marginLeft: -15,
                  marginTop: -15,
                  width: 30,
                  height: 30,
                }}
              >
                <View />
              </Tap>
            ))}
          </View>
        </>
      )}
    </>
  );
}

function Prologue({ walk }: { walk: () => void }) {
  const [page, turn] = useState(0);
  return (
    <>
      <Hint>
        Whisperveil Valley · {page + 1} / {story.length}
      </Hint>
      <Title>{story[page].title}</Title>
      <Live>{story[page].text}</Live>
      {page === story.length - 1 ? (
        <Btn title="Let’s explore" onPress={walk} />
      ) : (
        <Btn title="Next" onPress={() => turn(page + 1)} />
      )}
      {page > 0 && <Btn title="Previous" tone="white" onPress={() => turn(page - 1)} />}
    </>
  );
}

// Fixed orthographic projection from the original camera at (0,24,23).
// Both artwork layers use the same transform for touch and world coordinates.
function Meadow({neighbours,moving,
  children,
  skip,
  storyScreen,
  pose,
  watching,
  book,
  night,
  walking,
  go,
  move,
  target,
  fill,
  height: preferredHeight,
}: {
  neighbours:ReturnType<typeof resident>[];moving:boolean;children?: ReactNode;
  skip: () => void;
  storyScreen: boolean;
  watching?: Point;
  pose: { pos: Point; row: number; frame: number; mirror: boolean };
  book: FieldBook;
  night: boolean;
  walking: boolean;
  go: (i: number) => void;
  move: (p: Point) => void;
  target?: Point;
  fill: boolean;
  height: number;
}) {
  const pressed = useRef<Point | null>(null);
  const [{ width, height }, set] = useState({ width: 360, height: preferredHeight });
  const active = useActive();
  const [ready, loaded] = useState(false);
  const [panelHeight, measure] = useState(0);
  const available = walking ? height : Math.max(80, height - panelHeight - 16);
  const k = Math.max(walking ? width / 14 : Math.min(width / 11, available / 4.6), height / 16, width / 40),
    z = (k * 24) / Math.hypot(24, 23);
  const frameX = watching ? (pose.pos[0] + watching[0]) / 2 : pose.pos[0];
  const frameZ = watching ? (pose.pos[1] + watching[1]) / 2 - 1 : pose.pos[1];
  const x0 = Math.max(width - 52 * k, Math.min(52 * k, width / 2 - frameX * k));
  const y0 = Math.max(height - 42 * z, Math.min(42 * z, available * (watching ? 0.5 : 0.55) - frameZ * z));
  const x = (p: Point) => x0 + p[0] * k,
    y = (p: Point) => y0 + p[1] * z;
  const groundY = y(pose.pos) - (onBridge(...pose.pos) ? k * 0.173 : 0);
  const h = 2.24 * k,
    w = (h * 124) / 176;
  return (
    <View
      testID="meadow-map"
      style={[
        // Web scroll anchoring can otherwise move the whole world when the dialogue resizes.
        { overflow: Platform.OS === "web" ? ("clip" as "hidden") : "hidden", backgroundColor: "#839a4c" },
        fill ? { flexGrow: 1, minHeight: preferredHeight } : { height: preferredHeight },
      ]}
      onLayout={({ nativeEvent: { layout } }) => set({ width: layout.width, height: layout.height })}
    >
      <Image
        source={night ? require("../../assets/games/camp.jpg") : require("../../assets/games/meadow.jpg")}
        resizeMode="stretch"
        onLoadEnd={() => loaded(true)}
        style={{ position: "absolute", width: k * 104, height: z * 84, left: x0 - k * 52, top: y0 - z * 42 }}
      />
      {destinations.map(({ point }, i) => {
        const sx = x(point),
          sy = y(point);
        if (sx < -3 * k || sx > width + 3 * k || sy < -2 * k || sy > height + 4.2 * k) return null;
        if (i >= discoveries.length)
          return (
            <View
              key={i}
              pointerEvents="none"
              style={{
                position: "absolute",
                left: sx - w / 2,
                top: sy - (h * 170) / 176,
                zIndex: pose.pos[1] < point[1] ? 2 : 0,
              }}
            >
              <GuideActor
                row={i - discoveries.length}
                height={h}
                facing={guideFacing(point, pose.pos)}
                active={active && ready}
              />
            </View>
          );
        return (
          <ValleySubject key={i} index={i} player={pose.pos} x={sx} y={sy} k={k} active={active && ready} />
        );
      })}
      {walking && ready && <TrailLife neighbours={neighbours} active={active} player={pose.pos} heading={moving&&pose.row===2?(pose.mirror?-1:1):0} companion={book.companion} k={k} x={x} y={y} width={width} height={height}/>}
      {target && (
        <View
          style={{
            position: "absolute",
            left: x(target) - 10,
            top: y(target) - 6,
            width: 20,
            height: 12,
            borderWidth: 2,
            borderColor: c.gold,
            borderRadius: 10,
          }}
        />
      )}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: x(pose.pos) - 0.54 * k,
          top: groundY - 0.14 * k,
          width: 1.08 * k,
          height: 0.31 * k,
          borderRadius: 0.55 * k,
          backgroundColor: "#281e1744",
        }}
      />
      <View
        style={{
          position: "absolute",
          overflow: "hidden",
          left: x(pose.pos) - w / 2,
          zIndex: 1,
          top: groundY - h * (170 / 176),
          width: w,
          height: h,
          transform: [{ scaleX: pose.mirror ? -1 : 1 }],
        }}
      >
        <Image
          source={require("../../assets/games/asha.png")}
          resizeMode="stretch"
          style={{ width: w * 8, height: h * 3, left: -pose.frame * w, top: -pose.row * h }}
        />
      </View>
      {walking && (
        <>
          <Pressable
            style={[StyleSheet.absoluteFill, { zIndex: 3 }]}
            accessible={false}
            // The web click lacks responder coordinates. Capture the world
            // point at touch-down and only start walking on a completed tap.
            onPressIn={({ nativeEvent: { locationX, locationY } }) => {
              pressed.current = [(locationX - x0) / k, (locationY - y0) / z];
            }}
            onPress={() => {
              if (pressed.current) move(pressed.current);
              pressed.current = null;
            }}
          />
          {points.map((p, i) => {
            const seen = book.seen.includes(i),
              guide = i >= discoveries.length && i < fire,
              shift = guide ? (x(p) < width / 2 ? 1 : -1) * Math.max(40, 1.35 * k) : 0,
              Icon = i === fire ? Flame : guide ? MessageCircle : seen ? Check : Star;
            if (x(p) < 0 || x(p) > width || y(p) < 0 || y(p) > height + 15) return null;
            return (
              <Tap
                key={i}
                label={"Visit " + label(i)}
                onPress={() => go(i)}
                style={[
                  s.center,
                  {
                    position: "absolute",
                    width: 48,
                    height: 48,
                    zIndex: 4,
                    left: Math.max(0, Math.min(width - 48, x(p) - 24 + shift)),
                    top: Math.max(0, Math.min(height - 48, y(p) - k * 1.7 - 46)),
                  },
                ]}
              >
                <View
                  style={[
                    s.center,
                    {
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: guide ? "#127d7e" : seen ? c.green : c.gold,
                      borderWidth: 2,
                      borderColor: c.cream,
                    },
                  ]}
                >
                  <Icon size={21} color={seen ? c.white : c.forest} fill={seen ? "none" : c.cream} />
                </View>
              </Tap>
            );
          })}
        </>
      )}
      {!!children && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 5, justifyContent: "flex-end", padding: 10 }]}>
          {storyScreen && (
            <Image
              source={require("../../assets/games/valley.jpg")}
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
            />
          )}
          <Pressable accessible={false} testID="dialogue-backdrop" style={StyleSheet.absoluteFill} onPress={skip}/>
          <Tap
            label="Skip"
            onPress={skip}
            style={[
              s.row,
              {
                position: "absolute",
                top: 10,
                right: 10,
                borderColor: c.cream,
                borderWidth: 1,
                backgroundColor: c.forest,
                borderRadius: 24,
                minHeight: 44,
                paddingHorizontal: 14,
              },
            ]}
          >
            <T bold color={c.white}>
              Skip
            </T>
            <X size={17} color={c.white} />
          </Tap>
          <View
            onLayout={(e) => measure(e.nativeEvent.layout.height)}
            style={{
              backgroundColor: "#FFF8E4",
              maxHeight: "65%",
              borderRadius: 18,
              borderWidth: 2,
              borderColor: "#FFF1CB",
              overflow: "hidden",
            }}
          >
            <ScrollView
              nestedScrollEnabled
              contentContainerStyle={{ padding: 14 }}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          </View>
        </View>
      )}
      {!ready && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 5 }]}>
          <GameCover />
        </View>
      )}
    </View>
  );
}
