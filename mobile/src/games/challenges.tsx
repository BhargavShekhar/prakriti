import { SortBins, SwipeTurtle } from "./gestures";
import { feedback as pulse } from "../explorer/motion";
import { useContext, useEffect, useState, type ReactNode } from "react";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  type SharedValue,
} from "react-native-reanimated";
import { Image, Pressable, View, StyleSheet, useWindowDimensions } from "react-native";
import { Flag, Hand, Scissors } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { T, c, s, Btn, Tap, useMotion } from "../ui";
import { litter, slots, type Task } from "./campaign";
import { channel, flow, pipeBoard, signalCue, stepsBetween, turn } from "./puzzles";
import { Water } from "./water";
import { GameDisplay, Tool, Live, ghats, type Cue } from "./shared";

type Props = {
  stage: number;
  task: Task;
  water: number;
  collected: number[];
  paused: boolean;
  play: (cue: Cue) => void;
  advance: (ids: number[]) => void;
};
export function Sprite({ index, size = 44 }: { index: number; size?: number }) {
  return (
    <View pointerEvents="none" style={{ width: size, height: size, overflow: "hidden" }}>
      <Image
        source={require("../../assets/games/sprites.png")}
        resizeMode="stretch"
        style={{
          width: size * 3,
          height: size * 3,
          left: -(index % 3) * size,
          top: -Math.floor(index / 3) * size,
        }}
      />
    </View>
  );
}
function Board({
  description,
  count,
  tools,
  children,
  stage,
  paused,
}: {
  paused: boolean;
  description: string;
  count: string;
  tools?: ReactNode;
  children: ReactNode;
  stage: number;
}) {
  const { fullscreen } = useContext(GameDisplay);
  return (
    <>
      <Live>{description}</Live>
      <View
        style={[
          { borderRadius: 14, overflow: "hidden", backgroundColor: "#168e95" },
          fullscreen && { flexGrow: 1 },
        ]}
      >
        <Image source={ghats} style={{ ...StyleSheet.absoluteFill, width: "100%", height: "100%" }} />
        <View
          style={{
            ...StyleSheet.absoluteFill,
            backgroundColor: stage === 4 ? "#25385366" : stage === 6 ? "#de562629" : "transparent",
          }}
        />
        <Water rain={stage === 4} paused={paused} />
        <View style={[s.wrap, s.center, { padding: 8 }]}>{tools}</View>
        <View
          style={{
            alignSelf: "center",
            backgroundColor: c.forest,
            paddingVertical: 5,
            paddingHorizontal: 12,
            borderRadius: 12,
          }}
        >
          <T bold color={c.white} size={14}>
            {count}
          </T>
        </View>
        <View style={fullscreen && { flexGrow: 1, justifyContent: "center" }}>{children}</View>
      </View>
    </>
  );
}
// Share one current across the litter. Keep the hit areas still while the sprites drift.
function Floating({
  wave,
  rush,
  children,
}: {
  wave: SharedValue<number>;
  rush: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: wave.value * (rush ? 8 : 2) },
      { translateY: wave.value * 2 },
      { rotate: wave.value * 7 + "deg" },
    ],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Cleanup(props: Props) {
  const { stage, task, collected, play, advance, water, paused } = props;
  const rescue = task.type === "rescue",
    timed = task.type === "rush";
  const { fullscreen } = useContext(GameDisplay);
  const [areaHeight, setAreaHeight] = useState(232);
  const [cut, choose] = useState(rescue);
  const [hint, say] = useState("");
  const [picked, pick] = useState<number[]>([]);
  const [remaining, tick] = useState<number | null>(null);
  const running = remaining !== null && remaining > 0;
  const active = !timed || !!remaining;
  const motion = useMotion();
  const wave = useSharedValue(0);
  useEffect(() => {
    if (!motion || paused || rescue || !active) {
      wave.value = 0;
      return;
    }
    const duration = timed ? 1650 : 2100;
    wave.value = withSequence(
      withTiming(1, { duration: duration / 2 }),
      withRepeat(withTiming(-1, { duration }), -1, true),
    );
    return () => cancelAnimation(wave);
  }, [motion, paused, rescue, active, timed, wave]);
  const limit = 22 - stage + Math.min(water, 4) * 2;
  useEffect(() => {
    if (!running || paused) return;
    const id = setInterval(() => tick((t) => Math.max(0, (t ?? 0) - 1)), 1000);
    return () => clearInterval(id);
  }, [running, paused]);
  const size = rescue ? 6 : timed ? 9 : task.ids.length;
  const done = rescue || timed ? picked : task.ids.filter((i) => collected.includes(i));
  const description = rescue
    ? cut
      ? "Tap knot " + (done.length + 1) + " with the cutters to loosen the net."
      : "Choose Cutters to free the turtle."
    : cut
      ? "Tap the green fishing nets. Use Gloves for loose litter."
      : "Tap loose litter with Gloves. Use Cutters for green nets.";
  function pickup(id: number, net: boolean) {
    if (cut !== net || (rescue && id !== done.length)) {
      say(
        cut !== net
          ? net
            ? "Choose cutters for the net."
            : "Use gloves for loose litter."
          : "Cut knot " + (done.length + 1) + " next.",
      );
      play("miss");
      return;
    }
    play(net ? "snip" : "splash");
    say("");
    if (!timed && !rescue) advance([id]);
    else if (done.length + 1 === size) advance(task.ids);
    else pick([...done, id]);
  }
  if (!active)
    return (
      <>
        <Image source={ghats} style={{ width: "100%", height: 150, borderRadius: 14 }} />
        <Live>
          {(remaining === 0 ? "The current caught up! " : "A wave of litter is coming. ") +
            "Clear 9 items in " +
            limit +
            " seconds or take your time."}
        </Live>
        {[limit, -1].map((n) => (
          <Btn
            key={n}
            title={n < 0 ? "Untimed" : remaining === 0 ? "Try again" : "Start timer"}
            tone={n < 0 ? "mint" : "green"}
            onPress={() => {
              tick(n);
              pick([]);
              say("");
              choose(false);
              play("switch");
            }}
          />
        ))}
      </>
    );
  return (
    <Board
      paused={paused}
      stage={stage}
      description={hint || description}
      count={
        (running ? remaining + "s · " : "") + done.length + "/" + size + (rescue ? " knots" : " collected")
      }
      tools={[false, true].map((value) => (
        <Tool
          key={String(value)}
          title={value ? "Cutters" : "Gloves"}
          icon={value ? Scissors : Hand}
          selected={value === cut}
          onPress={() => {
            choose(value);
            say("");
            play("switch");
          }}
        />
      ))}
    >
      <View
        style={[s.center, fullscreen && !rescue ? { minHeight: 232, flexGrow: 1 } : { height: 232 }]}
        onLayout={(e) => setAreaHeight(e.nativeEvent.layout.height)}
      >
        {rescue && (
          <>
            <Sprite index={7} size={96} />
            <View style={{ position: "absolute", opacity: 1 - done.length * 0.15 }}>
              <Sprite index={5} size={106} />
            </View>
          </>
        )}
        {Array.from({ length: size }, (_, i) => {
          const id = timed || rescue ? i : task.ids[i];
          if (done.includes(id)) return null;
          const net = rescue || (i + stage) % (timed ? 3 : 5) === 2;
          const sprite = net ? 5 : (i * 3 + stage + (i > 4 ? 1 : 0)) % 5;
          const [x, y] = rescue
            ? [
                [23, 49],
                [74, 86],
                [20, 84],
                [76, 48],
                [49, 89],
                [49, 46],
              ][(i + stage) % 6]
            : slots[i];
          return (
            <View
              key={id}
              style={{
                position: "absolute",
                left: (x + "%") as `${number}%`,
                top: 32 + ((y - 46) / 43) * (areaHeight - 64),
                marginTop: -25,
                marginLeft: -25,
              }}
            >
              <Tap
                label={rescue ? "Knot " + (i + 1) : (net ? "Cut " : "Collect ") + litter[sprite]}
                onPress={() => pickup(id, net)}
                style={[
                  s.center,
                  { width: 50, height: 50 },
                  rescue && {
                    backgroundColor: c.gold,
                    borderWidth: 2,
                    borderColor: c.ink,
                    borderRadius: 25,
                  },
                ]}
              >
                {rescue ? (
                  <T size={20} bold>
                    {i + 1}
                  </T>
                ) : (
                  <Floating wave={wave} rush={timed}>
                    <Sprite index={sprite} size={50} />
                  </Floating>
                )}
              </Tap>
            </View>
          );
        })}
      </View>
    </Board>
  );
}
function Sort({ stage, task, advance, play, collected, paused }: Props) {
  const done = task.ids.filter((id) => collected.includes(id)).length;
  const [hint, say] = useState("");
  const sprite = [0, 1, 3, 2, 4, 1][(done + stage) % 6],
    correct = [0, 1, 0, 2, 2][sprite];
  const name = ["PET bottle", "Aluminium can", "Plastic bag", "Foil-lined packet", "Coated paper cup"][
    sprite
  ];
  function choose(i: number) {
    if (paused) return;
    if (i !== correct) {
      play("miss");
      say(["Look for plastic.", "Aluminium is a metal.", "This has more than one layer."][correct]);
    } else {
      if (done + 1 < task.ids.length) pulse("choose");
      play("splash");
      say("");
      advance([task.ids.find((id) => !collected.includes(id))!]);
    }
  }
  return (
    <Board
      paused={paused}
      stage={stage}
      description={hint || "Drag the item to a bin or tap the bin. Layered packaging goes in Mixed."}
      count={done + "/" + task.ids.length + " sorted"}
      tools={
        <View style={{ backgroundColor: c.cream, padding: 9, borderRadius: 12 }}>
          <Live>{name}</Live>
        </View>
      }
    >
      <SortBins key={done} paused={paused} choose={choose}>
        <Sprite index={sprite} size={106} />
      </SortBins>
    </Board>
  );
}
function Signals({ stage, task, advance, play, paused }: Props) {
  const [sequence] = useState(() =>
    Array.from({ length: 3 + Math.floor(stage / 2) }, () => Math.floor(Math.random() * 4)),
  );
  const [mode, set] = useState<"ready" | "auto" | "step" | "repeat">("ready");
  const [position, seek] = useState(0),
    [index, record] = useState(0),
    [hint, say] = useState(""),
    [lit, light] = useState(false);
  const watching = mode === "auto" || mode === "step",
    last = position === sequence.length - 1;
  function begin(next: "auto" | "step") {
    say("");
    record(0);
    seek(0);
    light(true);
    set(next);
    play("switch");
  }
  useEffect(() => {
    if (mode !== "auto" || paused) return;
    const id = setTimeout(
      () => {
        if (lit) light(false);
        else if (last) set("repeat");
        else {
          seek((n) => n + 1);
          light(true);
        }
      },
      lit ? 1650 : 350,
    );
    return () => clearTimeout(id);
  }, [mode, lit, last, paused]);
  return (
    <Board
      paused={paused}
      stage={stage}
      count={index + "/" + sequence.length + " signals"}
      description={
        hint ||
        (watching
          ? signalCue(sequence, position)
          : mode === "ready"
            ? "Remember the buoy numbers. Watch them play or go one at a time."
            : index
              ? index + " correct. Choose the next buoy."
              : "Your turn! Choose the buoys in the same order.")
      }
      tools={
        <>
          <Tool
            title={mode === "ready" ? "Watch signals" : "Replay"}
            disabled={mode === "auto"}
            onPress={() => begin("auto")}
          />
          <Tool
            title={mode !== "step" ? "Step by step" : last ? "My turn" : "Next signal"}
            onPress={() => {
              if (mode !== "step") begin("step");
              else if (last) set("repeat");
              else seek(position + 1);
            }}
          />
        </>
      }
    >
      <View style={[s.row, s.center, { paddingVertical: 68, flexWrap: "wrap" }]}>
        {[0, 1, 2, 3].map((i) => {
          const on = watching && lit && sequence[position] === i;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={"Buoy " + (i + 1)}
              disabled={mode !== "repeat"}
              onPress={() => {
                if (i !== sequence[index]) {
                  record(0);
                  say("Try again. Watch the same pattern or go step by step.");
                  play("miss");
                  set("ready");
                } else if (index + 1 === sequence.length) advance(task.ids);
                else {
                  play("splash");
                  record(index + 1);
                }
              }}
              style={({ pressed }) => [
                s.center,
                {
                  width: 56,
                  height: 70,
                  borderRadius: 28,
                  borderWidth: 4,
                  borderBottomWidth: 10,
                  borderColor: on ? c.white : "#b63a23",
                  backgroundColor: on || pressed ? c.gold : c.cream,
                  transform: [{ translateY: on ? -12 : 0 }],
                },
              ]}
            >
              <T bold size={24}>
                {i + 1}
              </T>
            </Pressable>
          );
        })}
      </View>
    </Board>
  );
}
const cell = (i: number, n: number) => "row " + (Math.floor(i / n) + 1) + ", column " + ((i % n) + 1);
function pipeLabel(i: number, mask: number, wet: boolean) {
  const ends = ["up", "right", "down", "left"].filter((_, bit) => mask & (1 << bit));
  return (
    cell(i, 3) +
    "." +
    (i === 3 ? " Inlet on left." : i === 5 ? " Filter on right." : "") +
    " Opens " +
    ends.join(" and ") +
    ". " +
    (wet ? "Water flowing." : "Dry.")
  );
}
function Grid({ stage, task, advance, play, water, paused }: Props) {
  const [board, rotate] = useState(() => pipeBoard(stage)),
    [feedback, say] = useState("");
  const [source, leak] = useState(() => Math.floor(Math.random() * 16)),
    [samples, test] = useState<number[]>([]),
    [path, move] = useState([5]);
  const { nets, moves } = channel(stage);
  const current = path[path.length - 1],
    left = moves - path.length + 1;
  const limit = (stage === 2 ? 6 : 5) + Number(water >= 2),
    remaining = limit - samples.length;
  const { wet } = flow(board);
  const pipes = task.type === "pipes",
    trace = task.type === "trace";
  const cols = pipes ? 3 : trace ? 4 : 5;
  const { fullscreen } = useContext(GameDisplay);
  const { width } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(width - 28);
  const size = Math.min(fullscreen ? 88 : 72, Math.floor((gridWidth - 5 * (cols - 1) - 8) / cols));
  const description = pipes
    ? "Rotate pipes clockwise. Connect the inlet on the left of row 2 to the filter on the right."
    : trace
      ? remaining
        ? "Find the leak. Each sample shows how many steps away it is, counting across and down."
        : "Out of samples. Try another leak."
      : left
        ? "Swipe the turtle or tap a neighbouring square. Reach the flag in row 2, column 5. Avoid the nets."
        : "Out of moves. Reset the route to try again.";
  const count = pipes ? wet.size + " connected" : trace ? remaining + " samples left" : left + " moves left";
  function legal(i: number) {
    return i >= 0 && i < 15 && left > 0 && !nets.includes(i) && stepsBetween(current, i, 5) === 1;
  }
  function swim(i: number) {
    if (paused || !legal(i)) return;
    if (i === 9) advance(task.ids);
    else {
      pulse("choose");
      move([...path, i]);
      play("splash");
      say("Turtle at " + cell(i, 5) + ". " + (left - 1) + " moves left.");
    }
  }
  function reset() {
    if (pipes) rotate(pipeBoard(stage));
    else if (trace) {
      test([]);
      leak(Math.floor(Math.random() * 16));
    } else move([5]);
    play("switch");
    say(pipes ? "Pipes reset." : "");
  }
  return (
    <Board
      paused={paused}
      stage={stage}
      description={description}
      count={count}
      tools={
        (!trace || !remaining) && (
          <Tool title={pipes ? "Reset pipes" : trace ? "Try again" : "Reset route"} onPress={reset} />
        )
      }
    >
      <View
        style={[s.center, { gap: 5, paddingVertical: fullscreen ? 8 : 18 }]}
        onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}
      >
        {pipes && (
          <View
            style={[
              s.row,
              {
                width: 3 * size + 10,
                justifyContent: "space-between",
                backgroundColor: c.cream,
                borderRadius: 8,
                padding: 5,
              },
            ]}
          >
            <T bold>In →</T>
            <T bold>→ Filter</T>
          </View>
        )}
        {Array.from({ length: trace ? 4 : 3 }, (_, r) => (
          <View key={r} style={[s.row, { gap: 5 }]}>
            {Array.from({ length: cols }, (_, j) => {
              const i = r * cols + j;
              const tested = samples.includes(i),
                distance = stepsBetween(source, i, 4);
              const possible = legal(i);
              const occupant =
                i === current
                  ? "Turtle"
                  : nets.includes(i)
                    ? "Net"
                    : i === 9
                      ? "Finish flag"
                      : path.includes(i)
                        ? "Visited square"
                        : "Open square";
              const reading =
                cell(i, 4) + ". Leak is " + distance + (distance === 1 ? " step away." : " steps away.");
              const label = pipes
                ? "Rotate pipe at " + pipeLabel(i, board[i], wet.has(i))
                : trace
                  ? "Sample " + (tested ? "at " + reading : cell(i, 4))
                  : occupant + " at " + cell(i, 5) + (possible ? ". Move here." : "");
              function tap() {
                if (pipes) {
                  const next = board.map((m, k) => (i === k ? turn(m) : m)),
                    result = flow(next);
                  rotate(next);
                  play("switch");
                  say(pipeLabel(i, next[i], result.wet.has(i)) + " " + result.wet.size + " connected.");
                  if (result.connected) advance(task.ids);
                } else if (trace) {
                  if (tested || !remaining) return;
                  if (i === source) advance(task.ids);
                  else {
                    test([...samples, i]);
                    play("splash");
                    say(reading + " " + (remaining - 1) + " samples left.");
                  }
                } else swim(i);
              }
              if (!pipes && !trace && i === current)
                return (
                  <SwipeTurtle key={i} paused={paused || !left} step={(delta) => swim(current + delta)}>
                    <View
                      accessible
                      accessibilityLabel={label}
                      style={[
                        s.center,
                        { width: size, height: size, borderRadius: 10, backgroundColor: c.mint },
                      ]}
                    >
                      <Sprite index={7} size={size - 4} />
                    </View>
                  </SwipeTurtle>
                );
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  key={i}
                  disabled={pipes ? false : trace ? tested || !remaining : !possible}
                  onPress={tap}
                  style={({ pressed }) => [
                    s.center,
                    {
                      width: size,
                      height: size,
                      borderRadius: 10,
                      backgroundColor: pressed
                        ? c.gold
                        : pipes
                          ? wet.has(i)
                            ? c.blue
                            : c.cream
                          : trace
                            ? tested
                              ? c.gold
                              : c.white
                            : possible
                              ? "#FFF3B3"
                              : path.includes(i)
                                ? c.mint
                                : "#a5e6df",
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  {pipes ? (
                    <Svg width={size} height={size} viewBox="0 0 40 40">
                      {[1, 2, 4, 8].map((bit, n) =>
                        board[i] & bit ? (
                          <Path
                            key={bit}
                            d="M20 -2V20"
                            transform={"rotate(" + n * 90 + " 20 20)"}
                            stroke={wet.has(i) ? "#0873ae" : "#765039"}
                            strokeLinecap="round"
                            strokeWidth={9}
                          />
                        ) : null,
                      )}
                    </Svg>
                  ) : trace ? (
                    <T size={22} bold>
                      {tested ? distance : "?"}
                    </T>
                  ) : nets.includes(i) ? (
                    <Sprite index={5} size={size - 4} />
                  ) : i === 9 ? (
                    <Flag fill={c.gold} color={c.forest} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      {!!feedback && (
        <View style={{ padding: 8, backgroundColor: c.mint }}>
          <Live>{feedback}</Live>
        </View>
      )}
    </Board>
  );
}
export function Challenge(props: Props) {
  switch (props.task.type) {
    case "clean":
    case "rush":
    case "rescue":
      return <Cleanup {...props} />;
    case "sort":
      return <Sort {...props} />;
    case "signal":
      return <Signals {...props} />;
    default:
      return <Grid {...props} />;
  }
}
