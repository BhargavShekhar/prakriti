import { useEffect, useState, type ReactNode } from "react";
import { activities, litter, slots, type Task } from "./campaign";
import { channel, flow, pipeBoard, stepsBetween, turn } from "./puzzles";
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
  return <>
    <div className="gg-objective">
      <h2>{activities[task.type]}<span>Task {task.step + 1}/3</span></h2>
      <Guide activity={task.type} onPause={onPause} />
    </div>
    <p className="gg-instruction" role="status" data-warning={!!hint}>{hint || description}</p>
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
    <div className="gg-sort" key={done}><Sprite index={sprite} /><strong>{name}</strong></div>
  </Board>;
}

function Signals(props: Props) {
  const { stage, task, play, advance } = props;
  const [sequence] = useState(() => Array.from({ length: 3 + Math.floor(stage / 2) }, () => Math.floor(Math.random() * 4)));
  const [flash, setFlash] = useState(-1);
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState("");
  const watching = flash >= 0 && flash < sequence.length * 2;
  useEffect(() => {
    if (!watching || props.paused) return;
    const timer = setTimeout(() => setFlash(f => f + 1), flash % 2 ? 220 : 620);
    return () => clearTimeout(timer);
  }, [watching, flash, props.paused]);
  return <Board {...props} counter={index + "/" + sequence.length + " signals"} hint={hint}
    description={watching ? "Watch the flashing buoys." : flash < 0 ? "Choose Watch signals to see the pattern." : "Your turn! Tap the buoys in the order they flashed."}
    actions={<button className="gg-primary" disabled={watching} onClick={() => {
      setHint(""); setIndex(0); setFlash(0); play("switch");
    }}>{flash < 0 ? "Watch signals" : "Replay"}</button>}>
    <div className="gg-buoys">
      {[0,1,2,3].map(i => <button key={i} className="gg-buoy"
        data-lit={watching && flash % 2 === 0 && sequence[flash / 2] === i}
        aria-label={"Buoy " + (i + 1)} disabled={watching || flash < 0} onClick={() => {
          if (i !== sequence[index]) {
            setIndex(0); setHint("Try the pattern again."); play("miss"); setFlash(-1);
          } else if (index + 1 === sequence.length) advance(task.ids);
          else { play("splash"); setIndex(index + 1); }
        }}>{i + 1}</button>)}
    </div>
  </Board>;
}

function Filter(props: Props) {
  const { stage, task, play, advance } = props;
  const [board, setBoard] = useState(() => pipeBoard(stage));
  const wet = flow(board).wet;
  return <Board {...props} description="Rotate pipe tiles to connect the inlet on the left to the filter on the right."
    counter={wet.size + " connected"} actions={<button onClick={() => setBoard(pipeBoard(stage))}>Reset pipes</button>}>
    <div className="gg-pipes">
      {board.map((mask, i) => <button key={i} data-wet={wet.has(i)} aria-label={"Rotate pipe " + (i + 1)}
        onClick={() => {
          const next = board.map((m, j) => i === j ? turn(m) : m);
          play("switch"); setBoard(next);
          if (flow(next).connected) advance(task.ids);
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
  return <Board {...props} counter={(limit - samples.length) + " samples left"}
    description={missed ? "Out of samples. Try another leak." : "Find the leak. Each sample shows how many steps away it is, counting across and down."}
    actions={missed && <button className="gg-primary" onClick={() => {
      setSamples([]); setSource(Math.floor(Math.random() * 16)); play("switch");
    }}>Try again</button>}>
    <div className="gg-grid gg-samples">
      {Array.from({ length: 16 }, (_, i) => {
        const tested = samples.includes(i);
        return <button key={i} disabled={tested || missed} aria-label={"Sample " + (i + 1)} onClick={() => {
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
    description={left === 0 ? "Out of moves. Reset the route to try again." : "Tap a neighbouring square. Reach the flag without crossing a net."}
    actions={<button onClick={() => { setPath([5]); play("switch"); }}>Reset route</button>}>
    <div className="gg-grid gg-route">
      {Array.from({ length: 15 }, (_, i) =>
        <button key={i} aria-label={"Tile " + (i + 1)} data-trail={path.includes(i)}
          disabled={!left || nets.includes(i) || stepsBetween(current, i, 5) !== 1}
          onClick={() => {
            if (i === 9) advance(task.ids);
            else { setPath([...path, i]); play("splash"); }
          }}>
          {i === current ? <Sprite index={7} /> : nets.includes(i) ? <Sprite index={5} /> :
            i === 9 ? <svg width="34" height="36" viewBox="0 0 34 36" aria-label="Finish">
              <path d="M7 33V3H30L24 11L30 19H7" stroke="#164338" strokeWidth="3" fill="#ffce51"/>
            </svg> : null}
        </button>)}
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
