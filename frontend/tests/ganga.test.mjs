import test from "node:test";
import assert from "node:assert/strict";
import { activities, campaign, finishProject, missions, newVoyage, restore, dropSite, drift, driftBase, visitorDelay } from "../src/features/ganga/campaign.ts";
import { swimming } from "../src/features/ganga/swimming.ts";
import { channel, flow, pipeBoard, signalCue, stepsBetween, turn } from "../src/features/ganga/puzzles.ts";

test("each buoy cue identifies the current signal even when a number repeats", () => {
  const sequence = [3, 3, 0];
  assert.deepEqual(sequence.map((_, i) => signalCue(sequence, i)), [
    "Signal 1 of 3. Buoy 4.",
    "Signal 2 of 3. Buoy 4.",
    "Signal 3 of 3. Buoy 1.",
  ]);
});

test("legacy saves keep project choices and in-progress or cleared tasks", () => {
  assert.deepEqual(restore({ projects: [], collected: [] }), newVoyage());
  const first = restore({ projects: [], collected: [3, 1] });
  assert.equal(first.collected.length, 2);
  const next = restore({ projects: ["water"], collected: [0, 1, 2, 3, 4, 5] });
  assert.equal(next.projects[0], "water");
  assert.equal(campaign(next).stops[1].current.step, 1);
  assert.equal(campaign(restore({ projects: [], collected: [5,4,3,2,1,0] })).stops[0].current, undefined);
});

test("all 256 project paths can be played out of order with saves between tasks", () => {
  assert.deepEqual(new Set(missions.flatMap(m => m.tasks)), new Set(Object.keys(activities)));
  for (let path = 0; path < 256; path++) {
    let progress = newVoyage();
    progress.collected.push(240, 251);
    for (const site of [4, 1, 5, 0, 3, 7, 6, 2]) {
      for (let step = 0; step < 3; step++) {
        const current = campaign(progress).stops[site].current;
        assert.equal(current.step, step);
        for (const id of current.ids) {
          assert.ok(id >= 0 && id < 240);
          assert.ok(!progress.collected.includes(id));
          progress.collected.push(id);
          progress = restore(structuredClone(progress));
        }
      }
      assert.equal(campaign(progress).stops[site].current, undefined);
      progress = finishProject(progress, site, (path >> site) & 1 ? "water" : "habitat");
      assert.ok(campaign(progress).stops[site].done);
      assert.deepEqual(progress.collected, [240,251]);
    }
    const end = campaign(progress);
    assert.ok(end.finished);
    assert.equal(end.health === 100, end.water === 4);
    assert.equal(end.wildlife === 3, end.water === 4 || end.water === 3);
  }
});

test("turtle courses have routes within the move limit", () => {
  missions.forEach((mission, i) => {
    if (!mission.tasks.includes("route")) return;
    const { nets, moves } = channel(i);
    const reachable = new Set([5]);
    for (let m = 0; m < moves; m++) {
      for (const from of [...reachable]) {
        for (let to = 0; to < 15; to++) {
          if (!nets.includes(to) && stepsBetween(from, to, 5) === 1) reachable.add(to);
        }
      }
    }
    assert.ok(reachable.has(9));
  });
});

test("pipe puzzles start disconnected and have a solution", () => {
  const solutions = [
    [1, [6,10,12,9,5,3,3,5,9]],
    [4, [5,3,9,12,5,6,3,10,9]],
    [7, [6,12,5,9,5,6,10,3,9]],
  ];
  for (const [stage, solution] of solutions) {
    const board = pipeBoard(stage);
    assert.equal(flow(board).connected, false);
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 4 && board[i] !== solution[i]; j++) board[i] = turn(board[i]);
    }
    assert.equal(flow(board).connected, true);
  }
});

test("visitor litter uses cleared positions without undoing restoration", () => {
  const boat = { x: 421, y: 1156 };
  const progress = newVoyage();
  assert.equal(dropSite([], boat), undefined);
  assert.equal(dropSite([0, 30, 119], boat), undefined);
  assert.equal(dropSite([driftBase], { x: drift[0][0], y: drift[0][1] }), undefined);
  progress.projects = missions.map((_, i) => i % 2 ? "habitat" : "water");
  progress.collected = drift.map((_, i) => driftBase + i);
  const before = campaign(progress);
  const first = dropSite(progress.collected, boat, () => 0);
  const second = dropSite(progress.collected, boat, () => .99);
  assert.ok(first && second && first.id !== second.id);
  assert.ok(first.distance <= 215 && second.distance <= 215);
  progress.collected = progress.collected.filter(id => id !== first.id);
  assert.deepEqual(campaign(restore(progress)), before);
  assert.equal(progress.collected.length, drift.length - 1);
  progress.collected.push(first.id);
  assert.equal(progress.collected.length, drift.length);
});

test("visitor boats wait longer after a pass and keep the water project bonus", () => {
  assert.equal(visitorDelay(true, 0, () => 0), 18);
  assert.equal(visitorDelay(true, 0, () => 1), 30);
  assert.equal(visitorDelay(false, 0, () => 0), 25);
  assert.equal(visitorDelay(false, 0, () => 1), 45);
  assert.equal(visitorDelay(false, 4, () => 0), 33);
  assert.equal(visitorDelay(false, 6, () => 0), 33);
});

test("river wildlife unlocks in order and faces along continuous underwater paths", () => {
  const kinds = ["fish", "turtle", "dolphin"];
  for (let level = 0; level <= 3; level++) {
    assert.deepEqual(new Set(swimming(level, 0).map((p) => p.kind)), new Set(kinds.slice(0, level)));
  }
  for (let frame = 0; frame < 1200; frame++) {
    const now = swimming(3, frame / 30);
    const next = swimming(3, (frame + 1) / 30);
    for (const p of now) {
      assert.ok(p.x >= 297 && p.x <= 727);
      if (p.y < -p.size / 2 || p.y > 1536 + p.size / 2) continue;
      const dx = next[p.id].x - p.x;
      const dy = next[p.id].y - p.y;
      const distance = Math.hypot(dx, dy);
      assert.ok(distance < 3);
      assert.ok(dx * Math.sin(p.angle) - dy * Math.cos(p.angle) > 0.99 * distance);
      if (p.kind === "turtle") assert.ok(Math.abs(p.x - 512) > 120);
      if (p.kind === "dolphin") assert.ok(Math.abs(p.x - 512) < 80);
    }
  }
});

test("fish swim in groups, turtles paddle more slowly and dolphins surface between dives", () => {
  const frames = Array.from({ length: 300 }, (_, i) => swimming(3, i / 30));
  const [leader, follower] = frames[0];
  const turtle = frames[0].find(p => p.kind === "turtle");
  const dolphin = frames[0].find(p => p.kind === "dolphin");
  const beats = id => frames.slice(1).filter((frame, i) => frame[id].stroke * frames[i][id].stroke < 0).length;
  assert.ok(beats(leader.id) > beats(turtle.id) * 3);
  assert.ok(frames.some(frame => frame[dolphin.id].surface < 0.05));
  assert.ok(frames.some(frame => frame[dolphin.id].surface > 0.95));
  for (const frame of frames) {
    const a = frame[leader.id], b = frame[follower.id];
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 85);
  }
});
