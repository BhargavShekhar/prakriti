export type Project = "water" | "habitat";
export type Progress = { projects: (Project | "open")[]; collected: number[] };
export type Checkpoint = Progress & { revision: number };
export type Sync = (save?: Checkpoint) => Promise<Checkpoint & { conflict?: boolean }>;

export const litter = ["plastic bottle", "can", "plastic bag", "wrapper", "cup", "fishing net"];
export const animals = ["Fish", "Turtle", "Ganga dolphin"];
export const activities = {
  clean: "Clear the shallows",
  sort: "Sort the catch",
  signal: "Repeat the buoy signals",
  rescue: "Free the turtle",
  trace: "Find the leaking drain",
  pipes: "Repair the filter",
  rush: "Beat the current",
  route: "Guide the turtle home",
};
export type Activity = keyof typeof activities;
export const missions = [
  { name: "Sunrise Ghat", x: 324, y: 1110, tasks: ["clean", "sort", "signal"], water: "Set up refill stations", habitat: "Plant native reeds" },
  { name: "Boat Landing", x: 342, y: 1415, tasks: ["signal", "clean", "pipes"], water: "Add bins to boats", habitat: "Protect a quiet inlet" },
  { name: "River Market", x: 301, y: 593, tasks: ["sort", "trace", "rush"], water: "Start a bag exchange", habitat: "Restore shady riverbanks" },
  { name: "Fishing Village", x: 701, y: 707, tasks: ["rescue", "route", "signal"], water: "Collect worn fishing gear", habitat: "Create a net-free refuge" },
  { name: "Lotus Marsh", x: 709, y: 988, tasks: ["trace", "pipes", "rescue"], water: "Fit litter traps in drains", habitat: "Restore a wetland" },
  { name: "Ferry Pier", x: 340, y: 386, tasks: ["route", "sort", "rush"], water: "Replace throwaway cups", habitat: "Mark a slow boat zone" },
  { name: "Festival Ghat", x: 315, y: 138, tasks: ["signal", "rush", "trace"], water: "Organise waste collection", habitat: "Keep nesting banks dark" },
  { name: "Turtle Cove", x: 705, y: 244, tasks: ["pipes", "rescue", "route"], water: "Fund a cleanup crew", habitat: "Reconnect a side channel" },
] as const;

// The first 240 IDs reserve ten checkpoints per task, three tasks per stop.
// Drift pickups are separate so they can be collected even after all stops.
export const drift = [[475,1240],[621,1165],[688,1365],[408,943],[553,815],[383,727],
  [673,560],[520,479],[402,291],[582,140],[574,1030],[572,1400]];
export const driftBase = 240;
export function newVoyage(): Progress {
  return { projects: missions.map(() => "open"), collected: [] };
}

// Earlier linear saves used a growing project list and local wave indices.
// Credit completed waves and carry partial pickups into the first cleanup.
export function restore(save: Progress): Progress {
  if (save.projects.length === missions.length) return { projects: save.projects, collected: save.collected };
  const stage = save.projects.length;
  const water = save.projects.filter(p => p === "water").length;
  const size = stage === 0 ? 6 : Math.min(9, 7 + Math.floor(stage / 2)) - Math.min(water, 4);
  const waves = stage === 0 ? 1 : stage < 4 ? 2 : 3;
  const progress = newVoyage();
  progress.projects.splice(0, stage, ...save.projects);
  for (let i = 0; i < waves; i++) {
    const ids = Array.from({ length: size }, (_, n) => i * size + n);
    const task = taskInfo(stage, i, water);
    if (ids.every(id => save.collected.includes(id))) {
      progress.collected.push(...task.ids);
      if (i === waves - 1) {
        for (let j = waves; j < 3; j++) progress.collected.push(...taskInfo(stage, j, water).ids);
      }
    } else {
      const credit = Math.floor(ids.filter(id => save.collected.includes(id)).length * task.ids.length / size);
      progress.collected.push(...task.ids.slice(0, credit));
      break;
    }
  }
  return progress;
}

function taskInfo(stage: number, step: number, water: number) {
  const type = missions[stage].tasks[step];
  const size = type === "clean" ? (stage ? 9 : 6) - Math.min(water, 3) :
    type === "sort" ? 3 + Math.min(stage, 3) : 1;
  const ids = Array.from({ length: size }, (_, i) => stage * 30 + step * 10 + i);
  return { type, ids, step };
}

export function campaign(progress: Progress) {
  const { projects, collected } = progress;
  const water = projects.filter(p => p === "water").length;
  const habitat = projects.filter(p => p === "habitat").length;
  const completed = water + habitat;
  const wildlife = Number(completed > 0) + Number(habitat >= 2) + Number(habitat >= 4 && water >= 3);
  const stops = missions.map((mission, stage) => {
    const tasks = mission.tasks.map((_, step) => taskInfo(stage, step, water));
    const current = tasks.find(t => t.ids.some(id => !collected.includes(id)));
    const done = projects[stage] !== "open";
    const fraction = current ? (current.step + current.ids.filter(id => collected.includes(id)).length / current.ids.length) / 3 : 1;
    return { ...mission, current, done, fraction: done ? 1 : fraction };
  });
  const health = 20 + 5 * (Math.min(water, 4) + Math.min(habitat, 4)) +
    Math.floor(5 * stops.reduce((sum, s) => sum + s.fraction, 0));
  return { stops, water, habitat, completed, finished: completed === missions.length, health, wildlife };
}

export type Task = ReturnType<typeof taskInfo>;
export function finishProject(progress: Progress, stage: number, project: Project): Progress {
  return {
    projects: progress.projects.map((value, index) => index === stage ? project : value),
    collected: progress.collected.filter(id => Math.floor(id / 30) !== stage),
  };
}

export const slots = [[17,51],[49,54],[80,50],[32,69],[65,69],[77,87],[20,86],[48,87],[89,68]];

// Reuse cleared drift positions so returning litter fits existing account saves.
// Prefer the stretch in view, and keep drops away from the player's hull.
export function dropSite(collected: number[], boat: { x: number; y: number }, random = Math.random) {
  const options = collected.filter(id => id >= driftBase && id < driftBase + drift.length)
    .map(id => {
      const [x, y] = drift[id - driftBase];
      return { id, x, y, distance: Math.hypot(x - boat.x, y - boat.y) };
    })
    .filter(site => site.distance > 80)
    .sort((a, b) => a.distance - b.distance);
  const nearby = options.filter(site => site.distance < 215);
  return nearby.length ? nearby[Math.floor(random() * nearby.length)] : options[0];
}

// Seconds of active sailing. Water projects still extend the quiet time between visits.
export function visitorDelay(first: boolean, water: number, random = Math.random) {
  return first ? 18 + random() * 12 : 25 + random() * 20 + 2 * Math.min(water, 4);
}
