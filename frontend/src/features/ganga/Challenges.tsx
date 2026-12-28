import { useEffect, useRef, useState, type ReactNode } from "react";
import { activities, litter, slots, type Task } from "./campaign";
import { channel, flow, pipeBoard, signalCue, stepsBetween, turn } from "./puzzles";
import { Guide } from "./Guide";
import { Sprite } from "./Sprite";
import { Water } from "./Water";
import type { Play } from "./sound";
import glove from "./glove.svg";
import cutters from "./cutters.svg";

type Props = {
  stage: number;
  task: Task;
  collected: number[];
  water: number;
  paused: boolean;
  onPause: (value: boolean) => void;
  play: Play;
  advance: (ids: number[]) => void;
};

function Board({ task, stage, children, description, actions, counter, tool, hint, onPause }: Props & {
  children: ReactNode; description: string; actions?: ReactNode; counter: ReactNode; tool?: string; hint?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return <>
    <div className="gg-objective">
      <h2 ref={heading} tabIndex={-1}>{activities[task.type]}<span>Task {task.step + 1}/3</span></h2>
      <Guide activity={task.type} onPause={onPause} />
    </div>
    <p className="gg-instruction" role="status" aria-atomic="true" data-warning={!!hint}>{hint || description}</p>
    <div className="gg-scene" data-tool={tool} role="group" aria-label={activities[task.type]}>
      <Water rain={stage === 4} />
      <div className="gg-toolbar">
        {actions && <div className="gg-tools" role="group" aria-label={tool ? "Choose a tool" : "Task controls"}>{actions}</div>}
        <div className="gg-count">{counter}</div>
      </div>
      {children}
    </div>
  </>;
}

function Cleanup(props: Props) {
  const { stage, task, collected, play, advance, water } = props;
  const rescue = task.type === "rescue";
  const timed = task.type === "rush";
  const [cut, setCut] = useState(rescue);
  const [hint, setHint] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const active = !timed || remaining !== null && remaining !== 0;
  const limit = 22 - stage + Math.min(water, 4) * 2;
  const running = timed && remaining !== null && remaining > 0;
  useEffect(() => {
    if (!running || props.paused) return;
    const tick = setInterval(() => {
      if (!document.hidden) setRemaining(t => Math.max(0, (t ?? 0) - 1));
    }, 1000);
    return () => clearInterval(tick);
  }, [running, props.paused]);

  const size = rescue ? 6 : timed ? 9 : task.ids.length;
  const done = timed || rescue ? picked : task.ids.filter(id => collected.includes(id));
  const description = rescue ? (cut ? "Tap knot " + (done.length + 1) + " with the cutters to loosen the net." : "Choose Cutters to free the turtle.") :
    cut ? "Tap the green fishing nets. Use Gloves for loose litter." :
      "Tap loose litter with Gloves. Use Cutters for green nets.";
  function pickup(id: number, net: boolean) {
    if (cut !== net || (rescue && id !== done.length)) {
      setHint(cut !== net ? net ? "Choose cutters for the net." : "Use gloves for loose litter." :
        "Cut knot " + (done.length + 1) + " next.");
      play("miss");
      return;
    }
    play(net ? "snip" : "splash");
    setHint("");
    if (timed || rescue) {
      if (done.length + 1 === size) advance(task.ids);
      else setPicked([...picked, id]);
    } else advance([id]);
  }

  return <Board {...props} tool={active ? cut ? "cut" : "grab" : undefined} hint={hint}
    description={description} counter={<span>{running && remaining + "s · "}{done.length}/{size}<span className="gg-unit">{rescue ? " knots" : " collected"}</span></span>}
    actions={active && [false, true].map(value =>
      <button key={Number(value)} aria-pressed={value === cut} onClick={() => {
        setCut(value); setHint(""); play("switch");
      }}>
        <img width="25" height="28" alt="" src={value ? cutters : glove} />{value ? "Cutters" : "Gloves"}
      </button>)}>
    {rescue && <div className="gg-trapped">
      <Sprite index={7} />
      <span style={{ opacity: 1 - picked.length * .15 }}><Sprite index={5} /></span>
    </div>}
    {!active ? <div className="gg-brief">
      <h2>{remaining === 0 ? "The current caught up!" : "A wave of litter is coming"}</h2>
      <p>Clear 9 items in {limit} seconds or take your time.</p>
      <div className="gg-tools">{[limit, -1].map(seconds =>
        <button key={seconds} className={seconds > 0 ? "gg-primary" : ""} onClick={() => {
          setRemaining(seconds); setPicked([]); setHint(""); setCut(false); play("switch");
        }}>{seconds > 0 ? (remaining === 0 ? "Try again" : "Start timer") : "Untimed"}</button>)}</div>
    </div> : Array.from({ length: size }, (_, i) => {
      const id = timed || rescue ? i : task.ids[i];
      const net = rescue || (i + stage) % (timed ? 3 : 5) === 2;
      const sprite = net ? 5 : (i * 3 + stage + (i > 4 ? 1 : 0)) % 5;
      const [x, y] = rescue ? [[23,49],[74,86],[20,84],[76,48],[49,89],[49,46]][(i + stage) % 6] : slots[i];
      const pickedUp = done.includes(id);
      return <button key={id} className={rescue ? "gg-knot" : "gg-item"} data-rush={timed}
        disabled={pickedUp} aria-hidden={pickedUp} aria-label={rescue ? "Knot " + (i + 1) : (net ? "Cut " : "Collect ") + litter[sprite]}
        style={{ left: x + "%", top: y + "%", animationDelay: pickedUp ? "0s" : -(i % 5) * .57 + "s" }}
        onClick={() => pickup(id, net)}>{rescue ? i + 1 : <Sprite index={sprite} />}</button>;
    })}
  </Board>;
}

function Sort(props: Props) {
  const { stage, task, collected, play, advance } = props;
  const done = task.ids.filter(id => collected.includes(id)).length;
  const [hint, setHint] = useState("");
  const sprite = [0, 1, 3, 2, 4, 1][(done + stage) % 6];
  const bins = ["Plastic", "Metal", "Mixed"];
  const correct = [0, 1, 0, 2, 2][sprite];
  const name = ["PET bottle", "Aluminium can", "Plastic bag", "Foil-lined packet", "Coated paper cup"][sprite];
  return <Board {...props} description="Choose a bin by material. Layered packaging goes in Mixed."
    counter={done + "/" + task.ids.length + " sorted"} hint={hint}
    actions={bins.map((bin, i) => <button key={bin} onClick={() => {
      if (i !== correct) {
        play("miss");
        setHint(["Look for plastic.", "Aluminium is a metal.", "This has more than one layer."][correct]);
      } else {
        play("splash"); setHint("");
        advance([task.ids.find(id => !collected.includes(id))!]);
      }
    }}>{bin}</button>)}>
    <div className="gg-sort" role="status" aria-atomic="true"><Sprite index={sprite} /><strong key={done}>{name}</strong></div>
  </Board>;
}

function Signals(props: Props) {
  const { stage, task, play, advance } = props;
  const [sequence] = useState(() => Array.from({ length: 3 + Math.floor(stage / 2) }, () => Math.floor(Math.random() * 4)));
  const replay = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<"ready" | "auto" | "step" | "repeat">("ready");
  const [position, setPosition] = useState(0);
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState("");
  const watching = mode === "auto" || mode === "step";
  const last = position === sequence.length - 1;
  const [lit, setLit] = useState(false);

  function begin(playback: "auto" | "step") {
    setHint("");
    setIndex(0);
    setPosition(0);
    setLit(true);
    setMode(playback);
    play("switch");
  }

  useEffect(() => {
    if (mode !== "auto" || props.paused) return;
    // Keep the numbered cue in the live region during the gap between flashes.
    const timer = setTimeout(() => {
      if (lit) setLit(false);
      else if (last) setMode("repeat");
      else {
        setPosition(p => p + 1);
        setLit(true);
      }
    }, lit ? 1650 : 350);
    return () => clearTimeout(timer);
  }, [mode, lit, last, props.paused]);

  const description = watching
    ? signalCue(sequence, position)
    : mode === "ready" ? "Remember the buoy numbers. Watch them play or go one at a time."
    : index ? index + " correct. Choose the next buoy." : "Your turn! Choose the buoys in the same order.";

  return <Board {...props} counter={<span>{index}/{sequence.length}<span className="gg-unit"> signals</span></span>}
    hint={hint} description={description}
    actions={<>
      <button ref={replay} className="gg-primary" aria-disabled={mode === "auto"} onClick={() => {
        if (mode !== "auto") begin("auto");
      }}>
        {mode === "ready" ? "Watch signals" : "Replay"}
      </button>
      <button onClick={() => {
        if (mode !== "step") begin("step");
        else if (last) setMode("repeat");
        else setPosition(position + 1);
      }}>{mode !== "step" ? "Step by step" : last ? "My turn" : "Next signal"}</button>
    </>}>
    <div className="gg-buoys">
      {[0,1,2,3].map(i => <button key={i} className="gg-buoy"
        data-lit={watching && lit && sequence[position] === i}
        aria-label={"Buoy " + (i + 1)} disabled={mode !== "repeat"} onClick={() => {
          if (i !== sequence[index]) {
            setIndex(0);
            setHint("Try again. Watch the same pattern or go step by step.");
            play("miss");
            setMode("ready");
            replay.current?.focus();
          } else if (index + 1 === sequence.length) advance(task.ids);
          else { play("splash"); setIndex(index + 1); }
        }}>{i + 1}</button>)}
    </div>
  </Board>;
}

function cell(index: number, columns: number) {
  return "row " + (Math.floor(index / columns) + 1) + ", column " + (index % columns + 1);
}

function pipeLabel(index: number, mask: number, wet: boolean) {
  const ends = ["up", "right", "down", "left"].filter((_, bit) => mask & (1 << bit));
  const edge = index === 3 ? " Inlet on left." : index === 5 ? " Filter on right." : "";
  return cell(index, 3) + "." + edge + " Opens " + ends.join(" and ") + ". " + (wet ? "Water flowing." : "Dry.");
}

function Filter(props: Props) {
  const { stage, task, play, advance } = props;
  const [board, setBoard] = useState(() => pipeBoard(stage));
  const [feedback, setFeedback] = useState("");
  const wet = flow(board).wet;
  return <Board {...props} description="Rotate the pipes clockwise. Connect the inlet on the left of row 2 to the filter on the right."
    counter={wet.size + " connected"} actions={<button onClick={() => {
      setBoard(pipeBoard(stage));
      setFeedback("Pipes reset.");
    }}>Reset pipes</button>}>
    <span className="sr-only" role="status" aria-atomic="true">{feedback}</span>
    <div className="gg-pipes">
      {board.map((mask, i) => <button key={i} data-wet={wet.has(i)} aria-label={"Rotate pipe at " + pipeLabel(i, mask, wet.has(i))}
        onClick={() => {
          const next = board.map((m, j) => i === j ? turn(m) : m);
          play("switch"); setBoard(next);
          const result = flow(next);
          setFeedback(pipeLabel(i, next[i], result.wet.has(i)) + " " + result.wet.size + " connected.");
          if (result.connected) advance(task.ids);
        }}>
        <svg viewBox="0 0 40 40" aria-hidden>
          {[1,2,4,8].map((bit, j) => mask & bit ? <path key={bit} d="M20 -1V20" transform={"rotate(" + j * 90 + " 20 20)"} /> : null)}
        </svg>
      </button>)}
    </div>
  </Board>;
}

function Trace(props: Props) {
  const { task, play, advance, stage, water } = props;
  const [source, setSource] = useState(() => Math.floor(Math.random() * 16));
  const [samples, setSamples] = useState<number[]>([]);
  const limit = (stage === 2 ? 6 : 5) + Number(water >= 2);
  const missed = samples.length >= limit;
  const latest = samples.at(-1);
  function reading(i: number) {
    const distance = stepsBetween(source, i, 4);
    return cell(i, 4) + ". Leak is " + distance + (distance === 1 ? " step away." : " steps away.");
  }
  return <Board {...props} counter={(limit - samples.length) + " samples left"}
    description={missed ? "Out of samples. Try another leak." : "Find the leak. Each sample shows how many steps away it is, counting across and down."}
    actions={missed && <button className="gg-primary" onClick={() => {
      setSamples([]); setSource(Math.floor(Math.random() * 16)); play("switch");
    }}>Try again</button>}>
    <span className="sr-only" role="status" aria-atomic="true">
      {latest !== undefined && reading(latest) + " " + (limit - samples.length) + " samples left."}
    </span>
    <div className="gg-grid gg-samples">
      {Array.from({ length: 16 }, (_, i) => {
        const tested = samples.includes(i);
        return <button key={i} aria-disabled={tested || missed}
          aria-label={tested ? "Sample at " + reading(i) : "Sample " + cell(i, 4)} onClick={() => {
          if (tested || missed) return;
          if (source === i) advance(task.ids);
          else { play("splash"); setSamples([...samples, i]); }
        }}>{tested ? stepsBetween(source, i, 4) : "?"}</button>;
      })}
    </div>
  </Board>;
}

function Route(props: Props) {
  const { stage, task, play, advance } = props;
  const { nets, moves } = channel(stage);
  const [path, setPath] = useState([5]);
  const current = path[path.length - 1];
  const left = moves - path.length + 1;
  return <Board {...props} counter={left + " moves left"}
    description={left === 0 ? "Out of moves. Reset the route to try again." : "Move to a neighbouring square. Reach the flag in row 2, column 5. Avoid the nets."}
    actions={<button onClick={() => { setPath([5]); play("switch"); }}>Reset route</button>}>
    <span className="sr-only" role="status" aria-atomic="true">
      {"Turtle at " + cell(current, 5) + ". " + left + (left === 1 ? " move left." : " moves left.")}
    </span>
    <div className="gg-grid gg-route">
      {Array.from({ length: 15 }, (_, i) => {
        const possible = left > 0 && !nets.includes(i) && stepsBetween(current, i, 5) === 1;
        const occupant = i === current ? "Turtle" : nets.includes(i) ? "Net" : i === 9 ? "Finish flag" :
          path.includes(i) ? "Visited square" : "Open square";
        return <button key={i} aria-label={occupant + " at " + cell(i, 5) + (possible ? ". Move here." : "")}
          data-trail={path.includes(i)} aria-disabled={!possible} tabIndex={possible || i === current ? 0 : -1}
          onClick={() => {
            if (!possible) return;
            if (i === 9) advance(task.ids);
            else { setPath([...path, i]); play("splash"); }
          }}>
          {i === current ? <Sprite index={7} /> : nets.includes(i) ? <Sprite index={5} /> :
            i === 9 ? <svg width="34" height="36" viewBox="0 0 34 36" aria-label="Finish">
              <path d="M7 33V3H30L24 11L30 19H7" stroke="#164338" strokeWidth="3" fill="#ffce51"/>
            </svg> : null}
        </button>;
      })}
    </div>
  </Board>;
}

export function Challenge(props: Props) {
  switch (props.task.type) {
    case "clean": case "rescue": case "rush": return <Cleanup {...props} />;
    case "pipes": return <Filter {...props} />;
    case "sort": return <Sort {...props} />;
    case "trace": return <Trace {...props} />;
    case "signal": return <Signals {...props} />;
    case "route": return <Route {...props} />;
  }
}
