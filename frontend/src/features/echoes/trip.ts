import {
  distance,
  canVisit,
  compassGoal,
  objective,
  talk,
  completeStop,
  type Reply,
  boardStop,
  ridgeStop,
  fireStop,
  friends,
  onBridge,
  stream,
  recordSighting,
  lanternReady,
  type Point,
  camp,
  discoveries,
  stops,
  nearbyStop,
  freshBook,
  restartBook,
  kindsSeen,
  blockedHint,
  clearLine,
  openBook,
} from "./outing";
import { createMeadow } from "./meadow";
import { soundscape } from "./sound";

import type { FieldImages } from "../../components/fieldbook";

type Scene =
  | "lantern"
  | "story"
  | "board"
  | "ridge"
  | "intro"
  | "chat"
  | "welcome"
  | "walk"
  | "question"
  | "answer"
  | "book"
  | "share"
  | "goodnight"
  | "pause"
  | "reset";

export function startTrip(canvas: HTMLCanvasElement, user: string, render: () => void, images: FieldImages) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const world = createMeadow(canvas, images),
    audio = soundscape();
  const key = "prakriti:outing:v1:" + user;
  let book = freshBook(),
    error = false;
  try {
    book = openBook(localStorage.getItem(key));
  } catch {
    error = true;
  }
  let view: Scene = "welcome";
  let beforeReset: Scene = "welcome";
  let active = 0,
    correct = false,
    response = "",
    introStart = 0,
    festivalStart = 0;
  let destination: Point | undefined,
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
  const residentLine = canvas.parentElement!.querySelector<HTMLElement>("[data-resident]")!;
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
    if (next === "reset") beforeReset = view;
    keys.clear();
    destination = undefined;
    speed = 0;
    status = "";
    view = next;
    response = "";
    audio.scene(next);
    save();
    render();
  }
  function walk() {
    sound();
    audio.reply();
    book.started = true;
    panel("walk");
  }
  function begin() {
    sound();
    if (book.started) return walk();
    introStart = time;
    panel("intro");
    audio.gust();
  }
  function skip() {
    walk();
    canvas.focus({ preventScroll: true });
  }
  function go(index: number) {
    if (view !== "walk") return;
    if (!canVisit(book, index)) return say("Finish your current task first.");
    if (nearby() !== index) return say("Move closer to interact.");
    sound();
    active = index;
    const [x] = stops[index];
    heading = [Math.sign(x - book.pos[0]), -0.15];
    if (index === fireStop) {
      audio.crackle();
      panel("share");
    } else if (index === boardStop || index === ridgeStop) {
      audio.paper();
      panel(index === boardStop ? "board" : "ridge");
    } else if (index >= discoveries.length) {
      audio.reply();

      panel("chat");
    } else {
      audio.call(index);
      correct = book.stage === "free" && book.seen.includes(index);
      panel(correct ? "answer" : "question");
    }
  }
  function stopAtObstacle(point: Point) {
    destination = undefined;
    speed = 0;
    const hint =
      !book.lit && point[0] > 42 ? "Light the lantern to open the eastern trail." : blockedHint(point);
    if (status !== hint) {
      save();
      say(hint);
    } else expires = time + 2;
  }
  function tap(x: number, y: number) {
    if (view !== "walk") return;
    sound();
    const to = world.pick(x, y);
    if ((!book.lit && to[0] > 42) || !clearLine(book.pos, to)) {
      stopAtObstacle(to);
      return;
    }
    status = "";
    destination = to;
    render();
  }
  function answer(choice: number) {
    if (view !== "question" || !canVisit(book, active) || (book.stage === "photo" && !book.photo)) return;
    correct = choice === discoveries[active].answer;
    if (!correct) {
      response = discoveries[active].fact;
      audio.miss();
      render();
      return;
    }
    book = recordSighting(book, active);
    audio.reward();
    panel("answer");
  }
  function choose(reply: Reply, line: string) {
    if (view !== "chat" || response) return;
    const next = talk(book, active - discoveries.length, reply);
    if (book === next) return;
    book = next;
    response = line;
    if (reply === "kind") audio.reward();
    else audio.miss();
    if (active === discoveries.length + 1 && book.stage === "bird" && reply === "kind") audio.call(6);
    save();
    render();
  }
  function investigate(ok: boolean) {
    if ((view !== "board" && view !== "ridge") || objective(book)?.stop !== active) return;
    if (!ok) {
      response = "Look at the bands of colour on the tail.";
      audio.miss();
      render();
      return;
    }
    book = completeStop(book, active);
    audio.reward();
    response =
      book.stage === "niko"
        ? "A red panda! Take the drawing to Niko across the north bridge."
        : book.stage === "photo"
          ? "Short curved horns… Mira saw a goral on the rocks southwest of camp. Bring Ira a photo."
          : "The goral still lives here! Your photo is in the valley archive. Explore anywhere now.";
    save();
    render();
  }
  function share(i: number) {
    book.favorite = i;
    audio.reply();
    panel("goodnight");
  }
  const arrows = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"];
  function nearby() {
    return nearbyStop(book.pos);
  }
  function keydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // Leave page navigation and other controls in charge outside this game.
    if (e.target instanceof Element && e.target !== document.body && !e.target.closest(".nature")) return;
    if (view === "welcome") {
      if (e.code === "Enter" && !e.repeat && !(e.target instanceof Element && e.target.closest("button,a")))
        begin();
      return;
    }
    // Let the native modal cancel event return to the correct screen.
    if (view === "reset") return;
    if (e.code === "Escape" && !e.repeat) {
      if (view === "walk") panel("pause");
      else skip();
      return;
    }
    if (view !== "walk") return;
    if (arrows.includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
      if (destination) {
        destination = undefined;
        render();
      }
    }
    if (e.repeat) return;
    if (e.code === "KeyJ") panel("book");
    if (e.code === "KeyE") {
      const i = nearby();
      if (i !== -1) go(i);
      else say("Stand near a pin to interact.");
    }
  }
  const keyup = (e: KeyboardEvent) => keys.delete(e.code);
  const blur = () => {
    keys.clear();
    destination = undefined;
    speed = 0;
    save();
  };
  function visibility() {
    audio.hidden(document.hidden);
    if (document.hidden) blur();
  }
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", blur);
  window.addEventListener("pagehide", save);
  const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  let priorNear = -1;
  function advance(dt: number) {
    const dx = down("ArrowRight", "KeyD") - down("ArrowLeft", "KeyA");
    const dz = down("ArrowDown", "KeyS") - down("ArrowUp", "KeyW");
    const dest = destination;
    const [x, z] = book.pos;
    const len = dest ? distance(book.pos, dest) : Math.hypot(dx, dz);
    const wanted = dest ? Math.min(5.8, Math.sqrt(25 * len)) : len ? 4.65 : 0;
    speed += Math.max(-dt * 15, Math.min(dt * 10, wanted - speed));
    if (len > 0.0001) heading = dest ? [(dest[0] - x) / len, (dest[1] - z) / len] : [dx / len, dz / len];
    const amount = dest ? Math.min(len, speed * dt) : speed * dt;
    if (amount > 0) {
      const p: Point = [x + heading[0] * amount, z + heading[1] * amount];
      if ((book.lit || p[0] <= 42) && clearLine(book.pos, p)) {
        if (status) {
          status = "";
          render();
        }
        book.pos = p;
        const old = step;
        step += amount * 3.68;
        if (Math.floor(old / Math.PI) !== Math.floor(step / Math.PI)) audio.step(onBridge(...p));
      } else {
        stopAtObstacle(p);
        return;
      }
    }
    if (dest && distance(book.pos, dest) < 0.035) {
      book.pos = dest;
      destination = undefined;
      speed = 0;
      save();
      render();
    }
    audio.river(Math.abs(book.pos[0] - stream(book.pos[1])));
    const here = nearby();
    if (priorNear !== here) {
      if (here >= 0 && here < discoveries.length && canVisit(book, here)) audio.call(here);
      priorNear = here;
      render();
    }
  }
  const place = (element: HTMLElement, [x, y]: Point) => {
    element.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
  };
  let lastDraw = "";
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.1, (now - last) * 0.001);
    last = now;
    const paused = view === "welcome" || view === "pause" || view === "reset" || view === "book";
    if (!paused) {
      time += dt;
      if (view === "intro" && time - introStart > 10) walk();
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
    // Static views still accept input and resize, but do not repaint the same
    // WebGL scene continuously behind a dialog or with motion disabled.
    const dialog = canvas.parentElement!.querySelector<HTMLElement>("[data-conversation]");
    const covered = dialog ? canvas.clientHeight - dialog.offsetTop : 0;
    if (paused || reducedMotion.matches) {
      const key = [
        view,
        ...book.pos,
        ...heading,
        speed,
        destination,
        book.stage,
        book.companion,
        covered,
        canvas.width,
        canvas.height,
        reducedMotion.matches,
      ].join();
      if (key === lastDraw) return;
      lastDraw = key;
    } else lastDraw = "";
    const focus = view === "lantern" || view === "share" || view === "goodnight";
    const watching = focus
      ? camp
      : view === "chat" || view === "board" || view === "ridge" || view === "question" || view === "answer"
        ? stops[active]
        : undefined;
    const {
      labels,
      greeting,
      hero,
      camp: fire,
    } = world.draw(
      book.pos,
      heading,
      step,
      speed,
      time,
      dt,
      focus,
      reducedMotion.matches,
      destination,
      watching,
      covered,
      book.companion,
      view === "walk",
      book,
      view === "intro" ? time - introStart : undefined,
      view === "lantern" ? time - festivalStart : undefined,
    );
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
    residentLine.hidden = !greeting;
    if (greeting) {
      const [x, y] = greeting.point;
      if (residentLine.textContent !== greeting.text) residentLine.textContent = greeting.text;
      place(residentLine, [Math.min(width - 201, Math.max(5, x - 98)), Math.max(53, y - 29)]);
    }
    const compass = canvas.parentElement!.querySelector<HTMLElement>("[data-compass]");
    const goal = compassGoal(book);
    if (compass && goal) {
      const target = stops[goal.stop];
      const dx = target[0] - book.pos[0],
        dz = target[1] - book.pos[1];
      compass.style.setProperty("--bearing", Math.atan2(dx, -dz) + "rad");
      const meters = Math.round(Math.hypot(dx, dz)) + " m";
      if (compass.textContent !== meters) compass.textContent = meters;
    }
  }
  frame = requestAnimationFrame(draw);
  return {
    snapshot: () => ({
      book: { ...book, seen: [...book.seen] },
      view,
      resettingFromTitle: view === "reset" && beforeReset === "welcome",
      active,
      response,
      status,
      correct,
      error,
      near: nearby(),
      ready: kindsSeen(book).size === 3,
    }),
    panel,
    begin,
    choose,
    investigate,
    go,
    tap,
    skip,
    walk,
    answer,
    share,
    toggle,
    companion(index: number | null) {
      if (index !== null && !friends(book).includes(index)) return;
      book.companion = index;
      save();
      render();
    },
    light() {
      if (view !== "share" || !lanternReady(book)) return;
      festivalStart = time;
      book = completeStop(book, fireStop);
      audio.festival();
      panel("lantern");
    },
    retry() {
      save();
      render();
    },
    photograph() {
      if (view !== "question" || book.stage !== "photo" || active !== 2) return;
      book.photo = world.photograph();
      audio.shutter();
      render();
    },
    rustle: audio.paper,
    replay() {
      sound();
      audio.call(active);
    },
    cancelReset() {
      if (view === "reset") panel(beforeReset);
    },
    reset(guide?: number) {
      if (view !== "reset") return;
      const next = restartBook(book, guide);
      if (book === next) return;
      book = next;
      active = 0;
      correct = false;
      heading = [0, 1];
      world.resetCamera();
      priorNear = -1;
      step = 0;
      nextCall = time + 6;
      audio.river(Math.abs(book.pos[0] - stream(book.pos[1])));
      if (guide === undefined) begin();
      else {
        panel("walk");
        go(discoveries.length + guide);
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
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
