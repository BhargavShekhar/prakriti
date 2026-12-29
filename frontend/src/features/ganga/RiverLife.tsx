import { useEffect, useEffectEvent, useRef } from "react";
import { driftBase, dropSite, visitorDelay } from "./campaign";
import { Swimmer } from "./Swimmer";
import { swimming } from "./swimming";

type Point = { x: number; y: number };
type Props = {
  boat: { current: Point };
  wildlife: number;
  water: number;
  collected: number[];
  paused: boolean;
  onDrop: (id: number) => void;
};

function VisitorBoat() {
  return <svg viewBox="0 0 72 120" width="72" height="120" aria-hidden>
    <path d="M36 4Q-2 49 17 104Q36 120 55 104Q74 49 36 4Z" fill="#97452e" stroke="#57392b" strokeWidth="3"/>
    <path d="M36 11Q6 55 22 100Q36 110 50 100Q66 55 36 11Z" fill="#ac623b" stroke="#ffdf87" strokeWidth="4"/>
    <path d="M17 43H55M16 72H56M20 96H52" stroke="#ffcc79" strokeWidth="5"/>
    {[43,76].map((y,i) => <g key={y} transform={`translate(36 ${y})`}>
      <path d="M-13 0 -24 -6 M13 0 24 -6" stroke="#bc693e" strokeWidth="7" strokeLinecap="round"/>
      <rect x="-16" y="-7" width="32" height="20" rx="8" fill={i ? "#fff1cd" : "currentColor"}/>
      <circle cy="-2" r="10" fill="#e29962"/>
      <path d="M-10 -3Q-10 -16 1 -14Q13 -12 10 3Q5 3 0 -1Q-6 4 -10 3Z" fill="#382121"/>
    </g>)}
  </svg>;
}

export function RiverLife({ boat, wildlife, water, collected, paused, onDrop }: Props) {
  const school = useRef<HTMLDivElement>(null);
  const visitor = useRef<HTMLDivElement>(null);
  const item = useRef<HTMLDivElement>(null);
  const state = useEffectEvent(() => ({ paused, collected, water }));
  const drop = useEffectEvent(onDrop);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const swimmers = Array.from(school.current!.querySelectorAll("svg"), node => ({
      node, offset: 0, side: 0, heading: null as number | null,
    }));
    let seconds = 0;
    function swim(dt: number) {
      seconds += dt;
      swimming(wildlife, seconds).forEach((pose, i) => {
        const { x, y, angle, kind, stroke, surface } = pose;
        const fish = swimmers[i];
        const { style } = fish.node;
        const dx = x - boat.current.x, dy = y - boat.current.y;
        const near = dt ? Math.max(0, 1 - Math.hypot(dx, dy) / 128) : 0;
        let heading = angle;
        if (kind === "fish") {
          // Pick a side once per encounter. Dart around the hull and regroup more slowly.
          if (!near) fish.side = 0;
          else if (!fish.side) fish.side = dx > 0 ? 1 : -1;
          const away = fish.side * near * 76;
          const step = (away - fish.offset) * (1 - Math.exp(-dt * (near ? 5 : 1.6)));
          fish.offset += step;
          const course = Math.atan2(Math.sin(angle) + step / (dt * 50 || 1), Math.cos(angle));
          const turn = course - (fish.heading ?? course);
          heading = (fish.heading ?? course) + Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 10);
          fish.heading = heading;
        }
        const depth = kind === "dolphin" ? surface * (1 - near) : 1;
        style.opacity = String(kind === "dolphin" ? .32 + .68 * depth : .93 - near * .5);
        style.transform = `translate(${x + fish.offset}px,${y}px) translate(-50%,-50%) rotate(${heading}rad)`;
        style.setProperty("--stroke", String(stroke));
        if (kind === "dolphin") style.setProperty("--surface", String(depth));
      });
    }
    swim(0);
    const canoe = visitor.current!;
    const parcel = item.current!;
    let visit: { x: number; y: number; site?: ReturnType<typeof dropSite>; dir: number; released: boolean } | null = null;
    let wait = visitorDelay(true, 0);
    let elapsed = 0, frame = 0, previous = performance.now();

    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      const delta = Math.min((now - previous) / 1000, .1);
      if (delta < .03) return;
      previous = now;
      const current = state();
      if (current.paused || document.hidden) return;

      if (wildlife && !reduced.matches) swim(delta);

      if (!visit) {
        wait -= delta;
        if (wait > 0) return;
        const p = boat.current;
        const site = dropSite(current.collected, p);
        const x = site?.x ?? p.x;
        visit = {
          x: x + (x < 512 ? 76 : -76),
          y: site?.y ?? p.y,
          dir: Math.random() < .5 ? -1 : 1,
          site, released: false,
        };
        canoe.style.color = ["#e45446", "#8c73ef", "#50c9d5"][Math.floor(Math.random() * 3)];
        if (site) {
          const sprite = (site.id - driftBase) % 5;
          parcel.style.backgroundPosition = (sprite % 3) * 50 + "% " + Math.floor(sprite / 3) * 50 + "%";
        }
        elapsed = 0;
      }

      elapsed += delta;
      const { x, y, dir, site } = visit;
      const offset = reduced.matches ? 0 : (elapsed - 5) * 79 * dir;
      canoe.style.opacity = String(Math.min(1, elapsed, Math.max(0, 10 - elapsed)));
      canoe.style.transform = `translate(${x - 36}px,${y + offset - 60}px) rotate(${dir === 1 ? 180 : 0}deg)`;
      if (site && !visit.released && elapsed >= 4.6) {
        const t = Math.min(1, (elapsed - 4.6) / .75);
        if (t < 1 && !reduced.matches) {
          parcel.style.opacity = "1";
          parcel.style.transform = `translate(${x + (site.x - x) * t - 22}px,${y - 22 - Math.sin(t * Math.PI) * 52}px) rotate(${t * 310}deg)`;
        } else {
          parcel.style.opacity = "0";
          visit.released = true;
          if (current.collected.includes(site.id)) drop(site.id);
        }
      }
      if (elapsed >= 10) {
        visit = null;
        wait = visitorDelay(false, current.water);
      }
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [boat, wildlife]);

  return <>
    <div ref={school} className="gg-school">
      {swimming(wildlife, 0).map(pose => <Swimmer key={pose.id} pose={pose} />)}
    </div>
    <div className="gg-visitor" ref={visitor} aria-hidden><VisitorBoat /></div>
    <div className="gg-toss gg-sprite" ref={item} aria-hidden />
  </>;
}
