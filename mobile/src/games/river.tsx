import { useEffect, useRef, useState, useEffectEvent, memo } from "react";
import { Image, View, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import { Map, Check } from "lucide-react-native";
import { T, Tap, Hint, c, s, Btn, useMotion } from "../ui";
import {
  activities,
  animals,
  campaign,
  litter,
  drift,
  driftBase,
  dropSite,
  missions,
  type Progress,
} from "./campaign";
import { Water } from "./water";
import { Boat, VisitorBoat } from "./boats";
import { Live, Sheet, Tool, type Cue } from "./shared";
import { Sprite } from "./challenges";

type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
function limit(x: number, y: number) {
  return { x: clamp(x, 297, 727), y: clamp(y, 65, 1471) };
}
type Visit = Point & { dir: number; age: number; site: ReturnType<typeof dropSite>; released: boolean };
type Props = {
  start: Point;
  progress: Progress;
  game: ReturnType<typeof campaign>;
  paused: boolean;
  enter: (i: number, p: Point) => void;
  changeLitter: (id: number, picked: boolean) => void;
  play: (cue?: Cue) => void;
};
const Backdrop = memo(function Backdrop({ scale }: { scale: number }) {
  return (
    <Image
      source={require("../../assets/games/river-map.png")}
      style={{ width: 1024 * scale, height: 1536 * scale }}
    />
  );
});
const Debris = memo(function Debris({ scale, collected }: { scale: number; collected: number[] }) {
  return (
    <>
      {drift.map(([x, y], i) =>
        collected.includes(i + driftBase) ? null : (
          <View key={i} style={{ position: "absolute", left: x * scale - 17, top: y * scale - 17 }}>
            <Sprite index={i % 5} size={34} />
          </View>
        ),
      )}
    </>
  );
});
export function River({ start, game, progress, paused, enter, changeLitter, play }: Props) {
  const motion = useMotion();
  const [chart, show] = useState(false);
  const [message, say] = useState("");
  const [course, setCourse] = useState<number | null>(null);
  const [width, setWidth] = useState(340);
  const height = clamp(useWindowDimensions().height * 0.45, 280, 475);
  const scale = Math.max(0.68, width / 1024);
  const [boat, draw] = useState({ ...start, angle: 0 });
  const target = useRef<Point | null>(null);
  const dock = missions.findIndex((m) => distance(m, boat) < 129);
  const afloat = drift.length - progress.collected.filter((id) => id >= driftBase).length;
  const left = clamp(boat.x * scale - width / 2 + (boat.x - 512) * 0.54 * scale, 0, 1024 * scale - width);
  const top = clamp(boat.y * scale - height / 2, 0, 1536 * scale - height);
  const [school] = useState(() =>
    animals.map((_, i) => ({
      origin: start as Point,
      end: limit(start.x + (Math.random() - 0.5) * 375, start.y + (Math.random() - 0.5) * (i ? 500 : 320)),
      age: 0,
      duration: 5 + i,
    })),
  );
  const clock = useRef({ wait: 6 + Math.random() * 6, visitor: null as Visit | null, paddle: 0 });
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => say(""), 3200);
      return () => clearTimeout(id);
    }
  }, [message]);
  const tick = useEffectEvent((dt: number) => {
    const life = clock.current;
    const dest = target.current;
    let p = boat;
    if (dest) {
      const dx = dest.x - boat.x,
        dy = dest.y - boat.y,
        len = distance(boat, dest);
      const ratio = Math.min(1, (218 * dt) / (len || 1));
      const delta = Math.atan2(dx, -dy) - boat.angle;
      p = {
        ...limit(boat.x + dx * ratio, boat.y + dy * ratio),
        angle: boat.angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 12),
      };
      life.paddle -= dt;
      if (life.paddle <= 0) {
        play("paddle");
        life.paddle = 1.08;
      }
      const i = drift.findIndex(
        ([x, y], i) => !progress.collected.includes(i + driftBase) && distance({ x, y }, p) < 42,
      );
      if (i !== -1) {
        changeLitter(i + driftBase, true);
        play("splash");
        say(afloat === 1 ? "All clear! Watch for passing boats." : "Litter collected!");
      }
      if (ratio === 1 || len < 2) {
        target.current = null;
        setCourse(null);
      }
    }
    if (motion)
      for (const [i, fish] of school.entries()) {
        fish.age += dt;
        if (fish.age >= fish.duration) {
          fish.origin = fish.end;
          fish.end = limit(p.x + (Math.random() - 0.5) * 375, p.y + (Math.random() - 0.5) * (i ? 500 : 320));
          fish.age = 0;
          fish.duration = Math.max(3, distance(fish.origin, fish.end) / (38 + 9 * i));
        }
      }
    const visitor = life.visitor;
    if (!visitor) {
      life.wait -= dt;
      if (life.wait <= 0) {
        const site = dropSite(progress.collected, p),
          x = site?.x ?? p.x;
        life.visitor = {
          site,
          x: x + (x < 512 ? 76 : -76),
          y: site?.y ?? p.y,
          age: 0,
          dir: Math.random() < 0.5 ? -1 : 1,
          released: false,
        };
      }
    } else {
      visitor.age += dt;
      if (visitor.site && !visitor.released && visitor.age >= (motion ? 5.35 : 4.6)) {
        visitor.released = true;
        if (progress.collected.includes(visitor.site.id)) {
          changeLitter(visitor.site.id, false);
          play("splash");
          say("A visitor dropped litter. Sail over it to pick it up.");
        }
      }
      if (visitor.age >= 10) {
        life.visitor = null;
        life.wait = 9 + Math.random() * 14 + 2 * Math.min(game.water, 4);
      }
    }
    if (dest || visitor || life.visitor || (motion && game.wildlife)) draw({ ...p });
  });
  useEffect(() => {
    if (paused || chart) return;
    let last = performance.now(),
      id = 0;
    function frame(now: number) {
      if (now - last >= 32) {
        tick(Math.min(0.05, (now - last) / 1000));
        last = now;
      }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [paused, chart]);
  function sail(i: number) {
    const site = missions[i];
    target.current = { x: site.x + (site.x < 512 ? 96 : -96), y: site.y + 30 };
    setCourse(i);
    show(false);
    say("");
    play("switch");
  }
  function steer(x: number, y: number) {
    target.current = limit((left + x) / scale, (top + y) / scale);
    setCourse(null);
    say("");
  }
  const { visitor: v } = clock.current;
  const toss = v ? clamp((v.age - 4.6) / 0.75, 0, 1) : 0;
  const site = game.stops[dock];
  const heading =
    course !== null
      ? "Sailing to " + missions[course].name
      : site
        ? site.name + (site.done ? " · Restored" : "")
        : "Explore the Ganga";
  return (
    <>
      <View
        style={{ height, overflow: "hidden", borderRadius: 14, backgroundColor: "#147779" }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <View pointerEvents="none" style={{ position: "absolute", left: -left, top: -top }}>
          <Backdrop scale={scale} />
          <View
            style={{
              position: "absolute",
              left: 290 * scale,
              width: 445 * scale,
              top: 0,
              height: 1536 * scale,
            }}
          >
            <Water overhead paused={paused || chart} />
          </View>
          {animals.slice(0, game.wildlife).map((name, i) => {
            const { origin, end, age, duration } = school[i];
            const f = motion ? 0.5 - 0.5 * Math.cos((Math.PI * age) / duration) : 1;
            const x = origin.x + (end.x - origin.x) * f,
              y = origin.y + (end.y - origin.y) * f;
            return (
              <View
                accessible
                accessibilityLabel={name}
                key={name}
                style={{
                  position: "absolute",
                  left: x * scale - 23,
                  top: y * scale - 23,
                  transform: [{ scaleX: end.x > origin.x ? -1 : 1 }],
                }}
              >
                <Sprite index={i + 6} size={46} />
              </View>
            );
          })}
          {v && (
            <View
              style={{
                position: "absolute",
                left: (v.x - 36) * scale,
                top: (v.y - 60 + (motion ? (v.age - 5) * 79 * v.dir : 0)) * scale,
                opacity: Math.min(1, v.age, 10 - v.age),
                transform: [{ rotate: v.dir === 1 ? "180deg" : "0deg" }],
              }}
            >
              <VisitorBoat scale={scale} />
            </View>
          )}
          {motion && v?.site && toss > 0 && toss < 1 && (
            <View
              style={{
                position: "absolute",
                left: (v.x + (v.site.x - v.x) * toss) * scale - 15,
                top: (v.y - Math.sin(toss * Math.PI) * 52) * scale - 15,
              }}
            >
              <Sprite index={(v.site.id - driftBase) % 5} size={30} />
            </View>
          )}
          <Debris scale={scale} collected={progress.collected} />
          <View
            style={{
              position: "absolute",
              left: (boat.x - 44) * scale,
              top: (boat.y - 54) * scale,
              transform: [{ rotate: boat.angle + "rad" }],
            }}
          >
            <Boat scale={scale} />
          </View>
        </View>
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPressIn={(e) => {
            play();
            steer(e.nativeEvent.locationX, e.nativeEvent.locationY);
          }}
          onTouchMove={(e) => steer(e.nativeEvent.locationX, e.nativeEvent.locationY)}
        />
        {game.stops.map((m, i) => {
          const x = m.x * scale - left,
            y = m.y * scale - top;
          if (x < 0 || x > width || y < 0 || y > height) return null;
          return (
            <Tap
              key={m.name}
              label={m.name + (m.done ? ", restored" : dock === i ? ", start tasks" : ", sail here")}
              style={[
                s.center,
                {
                  position: "absolute",
                  left: clamp(x - 24, 0, width - 48),
                  top: clamp(y - 24, 0, height - 48),
                  width: 48,
                  height: 48,
                  backgroundColor: m.done ? c.green : dock === i ? c.gold : c.cream,
                  borderRadius: 24,
                  borderWidth: 3,
                  borderColor: c.forest,
                },
              ]}
              onPress={() => (dock === i && !m.done ? enter(i, boat) : sail(i))}
            >
              {m.done ? (
                <Check color={c.white} />
              ) : (
                <T bold size={20}>
                  {i + 1}
                </T>
              )}
            </Tap>
          );
        })}
      </View>
      <View style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}>
        <Tool title="Set course" icon={Map} onPress={() => show(true)} />
        <T bold size={15}>
          {afloat ? afloat + " afloat" : "River clear"}
        </T>
      </View>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        <View style={{ flexGrow: 1, flexBasis: 160 }}>
          <View accessibilityLiveRegion="polite">
            <T bold size={19}>
              {heading}
            </T>
          </View>
          <Live>
            {message ||
              (site && !site.done && course === null
                ? "Complete three tasks and choose a river project."
                : game.finished
                  ? "Sail over new litter. Your projects stay restored."
                  : "Sail over litter to collect it. Tap the water or set a course.")}
          </Live>
        </View>
        {course === null && site && !site.done && (
          <Btn title={site.fraction ? "Continue" : "Start tasks"} onPress={() => enter(dock, boat)} />
        )}
      </View>
      {chart && (
        <Sheet title="Set course" close={() => show(false)}>
          {game.stops.map((m, i) => (
            <Tap
              key={i}
              onPress={() => sail(i)}
              style={{ minHeight: 54, borderBottomWidth: 1, borderColor: c.line, paddingBottom: 8 }}
            >
              <T bold>
                {i + 1} · {m.name}
              </T>
              <Hint>{m.done ? "Restored" : m.current ? activities[m.current.type] : "Choose a project"}</Hint>
            </Tap>
          ))}
          {afloat > 0 && <T bold>Floating litter</T>}
          {drift.map(([x, y], i) =>
            progress.collected.includes(driftBase + i) ? null : (
              <Tap
                key={i}
                style={[s.row, { minHeight: 48 }]}
                onPress={() => {
                  target.current = { x, y };
                  setCourse(null);
                  show(false);
                  say("Sailing to the " + litter[i % 5] + ".");
                  play("switch");
                }}
              >
                <Sprite index={i % 5} size={36} />
                <T bold>
                  Sail to {litter[i % 5]} · {i + 1}
                </T>
              </Tap>
            ),
          )}
        </Sheet>
      )}
    </>
  );
}
