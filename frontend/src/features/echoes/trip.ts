import {
  distance,
  type Point,
  approach,
  camp,
  discoveries,
  freshBook,
  kindsSeen,
  land,
  openBook,
  walkPath,
} from "./outing";
import { createMeadow } from "./meadow";
import { soundscape } from "./sound";

type Scene =
  | "welcome"
  | "walk"
  | "question"
  | "answer"
  | "book"
  | "share"
  | "goodnight"
  | "pause"
  | "reset";
export const fireStop = discoveries.length;
export function startTrip(canvas: HTMLCanvasElement, user: string, render: () => void) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const world = createMeadow(canvas),
    audio = soundscape();
  const key = "prakriti:outing:v1:" + user;
  let book = freshBook(),
    error = false;
  try {
    book = openBook(localStorage.getItem(key));
  } catch {
    error = true;
  }
  let view: Scene = book.started ? "walk" : "welcome";
  let active = 0,
    correct = false,
    target: number | null = null;
  let path: Point[] = [],
    heading: Point = [0, 1];
  let step = 0,
    speed = 0,
    time = 0,
    last = performance.now(),
    frame = 0,
    nextCall = 6,
    nextCrackle = 0;
  let status = "",
    expires = 0,
    enabled = false;
  const keys = new Set<string>();
  const markers = Array.from(canvas.parentElement!.querySelectorAll<HTMLElement>("[data-landmark]"));
  const reaction = canvas.parentElement!.querySelector<HTMLElement>("[data-reaction]")!;
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(book));
      error = false;
    } catch {
      error = true;
    }
  }
  function sound() {
    if (!book.muted && !enabled) enabled = audio.toggle();
  }
  function toggle() {
    book.muted = !book.muted;
    if (enabled || !book.muted) enabled = audio.toggle();
    if (enabled) audio.call(0);
    save();
    render();
  }
  function say(text: string) {
    status = text;
    expires = time + 3;
    render();
  }
  function panel(next: Scene) {
    keys.clear();
    path = [];
    target = null;
    speed = 0;
    status = "";
    view = next;
    save();
    render();
  }
  function walk() {
    sound();
    audio.reply();
    book.started = true;
    panel("walk");
  }
  function visit(index: number) {
    sound();
    active = index;
    const [x] = index === fireStop ? camp : discoveries[index].point;
    heading = [Math.sign(x - book.pos[0]), -0.15];
    if (index === fireStop) {
      audio.crackle();
      panel("share");
    } else {
      audio.call(index);
      correct = true;
      panel(book.seen.includes(index) ? "answer" : "question");
    }
  }
  function go(index: number) {
    const to = approach(index === fireStop ? camp : discoveries[index].point);
    walk();
    if (distance(book.pos, to) < 0.35) return visit(index);
    path = walkPath(book.pos, to);
    if (!path.length) {
      say("Try stepping back onto the path.");
      return;
    }
    target = index;
    render();
  }
  function tap(x: number, y: number) {
    if (view !== "walk") return;
    sound();
    const to = world.pick(x, y);
    const trail = walkPath(book.pos, to);
    if (!trail.length) {
      say("Tap dry ground or choose a stop in the field guide.");
      return;
    }
    status = "";
    path = trail;
    target = null;
    render();
  }
  function answer(choice: number) {
    correct = choice === discoveries[active].answer;
    if (!book.seen.includes(active)) book.seen.push(active);
    audio.shutter();
    panel("answer");
  }
  function share(i: number) {
    book.favorite = i;
    audio.reply();
    panel("goodnight");
  }
  const arrows = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"];
  function nearby() {
    return [...discoveries.map((d) => d.point), camp].findIndex((pt) => distance(book.pos, pt) < 2.14);
  }
  function keydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // Leave page navigation and other controls in charge outside this game.
    if (e.target instanceof Element && e.target !== document.body && !e.target.closest(".nature")) return;
    if (e.code === "Escape" && !e.repeat) {
      if (view === "walk") panel("pause");
      else walk();
      return;
    }
    if (view !== "walk") return;
    if (arrows.includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
      if (path.length) {
        path = [];
        target = null;
        render();
      }
    }
    if (e.repeat) return;
    if (e.code === "KeyJ") panel("book");
    if (e.code === "KeyE") {
      const i = nearby();
      if (i !== -1) go(i);
      else panel("book");
    }
  }
  const keyup = (e: KeyboardEvent) => keys.delete(e.code);
  const blur = () => {
    keys.clear();
    save();
  };
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", blur);
  window.addEventListener("pagehide", save);
  const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  let priorNear = -1;
  function advance(dt: number) {
    // Keep the same valid destinations, including when the preference changes mid-walk.
    if (reducedMotion.matches && path.length) {
      book.pos = path[path.length - 1];
      path = [];
      speed = 0;
      if (target !== null) visit(target);
      else {
        save();
        render();
      }
      return;
    }
    const dx = down("ArrowRight", "KeyD") - down("ArrowLeft", "KeyA");
    const dz = down("ArrowDown", "KeyS") - down("ArrowUp", "KeyW");
    const dest = path[0];
    const [x, z] = book.pos;
    const len = dest ? distance(book.pos, dest) : Math.hypot(dx, dz);
    const wanted = dest ? Math.min(3.25, Math.sqrt(15 * len)) : len ? 3.15 : 0;
    speed += Math.max(-dt * 15, Math.min(dt * 10, wanted - speed));
    if (len > 0.0001) heading = dest ? [(dest[0] - x) / len, (dest[1] - z) / len] : [dx / len, dz / len];
    const amount = dest ? Math.min(len, speed * dt) : speed * dt;
    if (amount > 0) {
      const p: Point = [x + heading[0] * amount, z + heading[1] * amount];
      if (land(...p)) {
        book.pos = p;
        const old = step;
        step += amount * 4.63;
        if (Math.floor(old / Math.PI) !== Math.floor(step / Math.PI)) audio.step();
      } else {
        path = [];
        target = null;
        speed = 0;
        render();
      }
    }
    if (dest && distance(book.pos, dest) < 0.035) {
      book.pos = dest;
      path.shift();
      if (!path.length) {
        speed = 0;
        save();
        if (target !== null) visit(target);
        else render();
      }
    }
    const here = nearby();
    if (priorNear !== here) {
      if (here >= 0 && here < fireStop && target === null) audio.call(here);
      priorNear = here;
      render();
    }
  }
  const place = (element: HTMLElement, [x, y]: Point) => {
    element.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
  };
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.1, (now - last) * 0.001);
    last = now;
    const paused = view === "pause" || view === "reset" || view === "book";
    if (!paused) {
      time += dt;
      if (view === "walk") advance(dt);
      if (status && time > expires) {
        status = "";
        render();
      }
      if (time > nextCall && view === "walk") {
        audio.call(book.pos[0] > 3 ? 3 : 0);
        nextCall = time + 11 + Math.random() * 12;
      }
      if (distance(book.pos, camp) < 5 && time > nextCrackle) {
        audio.crackle();
        nextCrackle = time + 0.1 + Math.random() * 0.66;
      }
    }
    const focus = view === "share" || view === "goodnight";
    const {
      labels,
      hero,
      camp: fire,
    } = world.draw(book.pos, heading, step, speed, time, dt, focus, reducedMotion.matches, path.at(-1));
    // Keep buttons inside the viewport and away from Asha when she stands beside a subject.
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    [...labels, fire].forEach(([x, y], i) => {
      const pin = markers[i];
      const visible = x >= 0 && x <= width && y >= -12 && y < height + 12;
      pin.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const left = x > width - 102 || (x > 102 && x < hero[0] && hero[0] - x < 145);
      pin.classList.toggle("pin-left", left);
      place(pin, [x, Math.min(height - 9, Math.max(54, y))]);
    });
    place(reaction, hero);
  }
  frame = requestAnimationFrame(draw);
  return {
    snapshot: () => ({
      book: { ...book, seen: [...book.seen] },
      view,
      active,
      target,
      status,
      correct,
      error,
      near: nearby(),
      ready: kindsSeen(book).size === 3,
    }),
    panel,
    go,
    tap,
    walk,
    answer,
    share,
    toggle,
    retry() {
      save();
      render();
    },
    replay() {
      sound();
      audio.call(active);
    },
    reset() {
      book = { ...freshBook(), muted: book.muted };
      heading = [0, 1];
      step = 0;
      panel("welcome");
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pagehide", save);
      save();
      audio.dispose();
      world.dispose();
    },
  };
}
export type Trip = ReturnType<typeof startTrip>;
export type Visit = ReturnType<Trip["snapshot"]>;
