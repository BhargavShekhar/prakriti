import { RiMap2Line, RiCheckLine, RiArrowRightLine } from "@remixicon/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { activities, drift, driftBase, missions, type Progress, type campaign } from "./campaign";
import type { Play } from "./sound";
import { RiverLife } from "./RiverLife";
import { Water } from "./Water";
import { Sprite } from "./Sprite";

type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const directions: Record<string, [number, number]> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

function Boat() {
  return <svg viewBox="0 0 88 108" width="88" height="108" aria-hidden>
    <path fill="#044e5c" opacity=".45" d="M46 5Q81 45 62 102H34Q12 48 46 5"/>
    <path fill="#e88834" stroke="#54341f" strokeWidth="3" d="M44 2Q75 42 58 99H30Q13 42 44 2Z"/>
    <path fill="#156d81" stroke="#ffe69a" strokeWidth="3" d="M44 10Q68 45 54 94H34Q20 45 44 10Z"/>
    <path stroke="#073e50" strokeWidth="3" d="M30 42H58M30 52H58M30 62H58M32 83H56"/>
    <path stroke="#f5ae52" strokeWidth="6" d="M30 35H58M27 67H61M30 89H58"/>
    <g className="gg-oars" stroke="#533626" strokeWidth="2" fill="#f9bf67">
      <path d="M48 52 14 68 2 78 1 70 12 64Z M40 52 74 68 86 78 87 70 76 64Z"/>
    </g>
    <path d="M30 52Q44 40 58 52L53 68H35Z" fill="#fa622f" stroke="#732a20" strokeWidth="2"/>
    <circle cx="44" cy="52" r="11" fill="#ffdf80" stroke="#713a17" strokeWidth="2"/>
    <circle cx="44" cy="52" r="7" fill="#ebac41"/>
  </svg>;
}

type Props = {
  start: Point;
  progress: Progress;
  play: Play;
  game: ReturnType<typeof campaign>;
  paused: boolean;
  changeLitter: (id: number, pickedUp: boolean) => void;
  enter: (index: number, position: Point) => void;
};
export function River({ start, progress, game, paused, play, changeLitter, enter }: Props) {
  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const hull = useRef<HTMLDivElement>(null);
  const position = useRef({ ...start });
  const destination = useRef<Point | null>(null);
  const [course, setCourse] = useState<number | null>(null);
  const [dock, setDock] = useState<number | null>(null);
  const [moving, setMoving] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [message, setMessage] = useState("");
  const afloat = drift.length - progress.collected.filter(id => id >= driftBase).length;
  const stopped = useEffectEvent(() => paused || showMap);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [message]);
  const pickup = useEffectEvent((p: Point) => {
    const index = drift.findIndex(([x, y], i) => !progress.collected.includes(driftBase + i) &&
      distance(p, { x, y }) < 42);
    if (index >= 0) {
      changeLitter(driftBase + index, true);
      play("splash");
      setMessage(afloat === 1 ? "All clear! Watch for passing boats." : "Litter collected!");
    }
  });
  const paddle = useEffectEvent(() => play("paddle"));
  useEffect(() => {
    const el = view.current!;
    const map = world.current!;
    const boat = hull.current!;
    const markers = map.querySelectorAll<HTMLButtonElement>(".gg-marker");
    let previousLeft = -1, previousTop = -1;
    const keys = new Set<string>();
    let frame = 0;
    let last = performance.now(), lastPaddle = 0, angle = 0;
    let prevDock: number | null = null;
    let wasMoving = false;
    let scale = 1, width = 0, height = 0;
    const resize = new ResizeObserver(() => {
      scale = Math.max(.68, el.clientWidth / 1024, el.clientHeight / 1536);
      previousLeft = -1;
      width = el.clientWidth / scale;
      height = el.clientHeight / scale;
    });
    resize.observe(el);
    function key(e: KeyboardEvent) {
      if (!(e.key in directions) || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (e.type === "keydown") {
        if (!keys.size) paddle();
        keys.add(e.key);
        destination.current = null;
        setCourse(null);
      } else keys.delete(e.key);
    }
    const clear = () => keys.clear();
    el.addEventListener("keydown", key);
    el.addEventListener("keyup", key);
    el.addEventListener("blur", clear);
    window.addEventListener("blur", clear);

    function animate(now: number) {
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      if (stopped()) {
        keys.clear();
        frame = requestAnimationFrame(animate);
        return;
      }
      const p = position.current;
      const target = destination.current;
      let dx = 0, dy = 0;
      if (target) {
        dx = target.x - p.x;
        dy = target.y - p.y;
      }
      keys.forEach(k => { dx += directions[k][0]; dy += directions[k][1]; });
      const length = Math.hypot(dx, dy);
      const active = length > 0 && (!target || length > 2);
      if (active) {
        const step = Math.min(218 * dt, target ? length : Infinity);
        p.x = clamp(p.x + dx / length * step, 297, 727);
        p.y = clamp(p.y + dy / length * step, 65, 1471);
        const turn = Math.atan2(dx, -dy) - angle;
        angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
        if (now - lastPaddle > 1080) { paddle(); lastPaddle = now; }
        pickup(p);
      } else if (target) {
        destination.current = null;
        setCourse(null);
      }
      if (active !== wasMoving) { setMoving(active); wasMoving = active; }
      const nearby = missions.findIndex(site => distance(site, p) < 129);
      const near = nearby === -1 ? null : nearby;
      if (near !== prevDock) { setDock(near); prevDock = near; }
      // Keep both banks in view on desktop. Pan the narrow camera toward shore.
      const left = clamp(p.x - width / 2 + (p.x - 512) * .54, 0, 1024 - width);
      const top = clamp(p.y - height / 2, 0, 1536 - height);
      // Keep whole stop buttons in view, clear of the course and litter controls.
      if (left !== previousLeft || top !== previousTop) {
        previousLeft = left;
        previousTop = top;
        markers.forEach((marker, i) => {
          const x = missions[i].x - left, y = missions[i].y - top;
          const inset = x * scale < 190 || (width - x) * scale < 150 ? 64 / scale : 0;
          const visible = x >= 0 && x <= width && y >= 0 && y <= height && height > inset + 52;
          marker.style.visibility = visible ? "visible" : "hidden";
          if (!visible) return;
          marker.style.left = left + clamp(x, 26, width - 26) + "px";
          marker.style.top = top + clamp(y, inset + 26, height - 26) + "px";
          marker.dataset.label = Math.min(x, width - x) < 85 ? "hidden" :
            y > inset + 92 ? "above" : height - Math.max(y, inset + 26) > 92 ? "below" : "hidden";
        });
      }
      map.style.transform = `scale(${scale}) translate(${-left}px,${-top}px)`;
      boat.style.transform = `translate(${p.x - 44}px,${p.y - 54}px) rotate(${angle}rad)`;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      el.removeEventListener("keydown", key);
      el.removeEventListener("keyup", key);
      el.removeEventListener("blur", clear);
      window.removeEventListener("blur", clear);
    };
  }, []);

  function sail(i: number) {
    play("switch");
    const site = missions[i];
    destination.current = { x: site.x + (site.x < 512 ? 96 : -96), y: site.y + 30 };
    setCourse(i);
    setMessage("");
    setShowMap(false);
    view.current?.focus({ preventScroll: true });
  }

  function point(e: React.PointerEvent<HTMLDivElement>) {
    const rect = world.current!.getBoundingClientRect();
    const scale = rect.width / 1024;
    const x = clamp((e.clientX - rect.left) / scale, 297, 727);
    const y = clamp((e.clientY - rect.top) / scale, 65, 1471);
    destination.current = { x, y };
    setCourse(null);
    setMessage("");
  }

  return <>
    <div className="gg-voyage">
      <div className="gg-view" ref={view} tabIndex={0} role="region" aria-label="Steer the boat with arrow keys or WASD, or tap the river"
        onPointerDown={e => {
          if (e.button !== 0 || (e.target as Element).closest("button")) return;
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          play();
          point(e);
        }}
        onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}>
        <div className="gg-world" ref={world}>
          <Water overhead />
          <RiverLife boat={position} collected={progress.collected} wildlife={game.wildlife}
            water={game.water} paused={paused || showMap} onDrop={id => {
              changeLitter(id, false);
              play("splash");
              setMessage("A visitor dropped litter. Sail over it to pick it up.");
            }} />
          {missions.map((m, i) => <button key={m.name} tabIndex={-1} className="gg-marker"
            data-near={dock === i} data-done={progress.projects[i] !== "open"}
            aria-label={m.name}
            onClick={() => dock === i && progress.projects[i] === "open" ? enter(i, { ...position.current }) : sail(i)}>
            <span>{m.name}</span><b>{progress.projects[i] === "open" ? i + 1 : <RiCheckLine size={20} aria-label="Completed" />}</b>
          </button>)}
          {drift.map(([x, y], i) => !progress.collected.includes(driftBase + i) &&
            <div key={i} className="gg-debris" style={{ left: x, top: y }}><Sprite index={i % 5} /></div>)}
          <div ref={hull} className="gg-boat" data-moving={moving}><Boat /></div>
        </div>
      </div>
      <button className="gg-chart" aria-expanded={showMap} onClick={() => setShowMap(!showMap)}>
        <RiMap2Line size={19} aria-hidden />{showMap ? "Close" : "Set course"}
      </button>
      <div className="gg-count" aria-live="polite">{afloat ? afloat + " afloat" : "River clear"}</div>
      {showMap && <div className="gg-ports">
        {game.stops.map((site, i) => <button key={i} onClick={() => sail(i)}>
          <strong>{i + 1} · {site.name}</strong>
          <small>{site.done ? "Restored" : site.current ? activities[site.current.type] : "Choose a project"}</small>
        </button>)}
      </div>}
    </div>
    <div className="gg-task gg-dock">
      <div aria-live="polite">
        <h2>{course !== null ? "Sailing to " + missions[course].name :
          dock !== null ? missions[dock].name + (progress.projects[dock] !== "open" ? " · Restored" : "") : "Explore the Ganga"}</h2>
        <p>{message || (dock !== null && course === null && !game.stops[dock].done
          ? "Complete three tasks and choose a river project."
          : game.finished ? "Sail over new litter to collect it. Your projects stay restored." :
            "Sail over litter to collect it. Use Set course to visit another stop.")}</p>
      </div>
      {dock !== null && course === null && !showMap && progress.projects[dock] === "open" &&
        <button className="gg-primary" onClick={() => enter(dock, { ...position.current })}>
          {game.stops[dock].fraction > 0 ? "Continue" : "Start tasks"} <RiArrowRightLine size={17} aria-hidden />
        </button>}
    </div>
  </>;
}
