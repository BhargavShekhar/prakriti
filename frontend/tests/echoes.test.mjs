import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approach,
  distance,
  objective,
  recordSighting,
  canVisit,
  compassGoal,
  talk,
  completeStop,
  boardStop,
  ridgeStop,
  fireStop,
  relationship,
  panels,
  lanternReady,
  finale,
  resident,
  approachSide,
  tents,
  trees,
  rocks,
  cairns,
  lanterns,
  trails,
  campStory,
  clearLine,
  blockedHint,
  guides,
  stops as landmarks,
  discoveries,
  freshBook,
  canReplay,
  restartBook,
  kindsSeen,
  land,
  nearbyStop,
  onBridge,
  openBook,
  startPoint,
  stream,
  walkPath,
} from "../src/features/echoes/outing.ts";

test("the fixed camera walk can reach every subject in either direction across the stream", () => {
  const stops = [startPoint, ...landmarks.map(approach)];
  landmarks.forEach((point, i) => assert.equal(nearbyStop(approach(point)), i));
  for (const from of stops)
    for (const to of stops) {
      const path = walkPath(from, to);
      assert.deepEqual(path.at(-1), to);
      let prev = from;
      let crossed = false;
      for (const next of path) {
        for (let j = 0; j <= 200; j++) {
          const [x, z] = next.map((v, i) => prev[i] + ((v - prev[i]) * j) / 200);
          assert.ok(land(x, z), [from, to, x, z].join());
          if (onBridge(x, z)) crossed = true;
        }
        prev = next;
      }
      if ((from[0] - stream(from[1])) * (to[0] - stream(to[1])) < 0) assert.ok(crossed);
    }
  assert.deepEqual(walkPath(startPoint, [stream(4), 4]), []);
});

test("a field page needs one of each kind and remembers the favourite", () => {
  const book = freshBook();
  book.seen = [3, 0, 4];
  assert.equal(kindsSeen(book).size, 2);
  book.seen.push(2);
  assert.equal(kindsSeen(book).size, 3);
  book.started = true;
  book.favorite = 4;
  assert.deepEqual(openBook(JSON.stringify(book)), book);
  for (const bad of [{ seen: [3, 3] }, { seen: [-1] }, { favorite: 5 }, { pos: [3, 6] }]) {
    assert.deepEqual(openBook(JSON.stringify({ ...book, ...bad })), freshBook());
  }
});

test("guides have two distinct ways to respond and never resolve encounters by proximity", () => {
  for (const [i, g] of guides.entries()) {
    assert.equal(new Set(g.choices).size, 2);
    assert.equal(new Set(g.replies).size, 2);
    const book = { ...freshBook(), pos: approach(g.point) };
    assert.equal(nearbyStop(book.pos), i + discoveries.length);
    assert.deepEqual(openBook(JSON.stringify(book)), book);
    if (i !== 0) assert.equal(talk(book, i, "kind"), book);
  }
});

test("Asha and each guide stand face to face on level ground", () => {
  for (const { point } of guides) {
    const [x, z] = approach(point);
    assert.equal(z, point[1]);
    assert.ok(Math.abs(x - point[0]) >= 1.5);
    assert.ok(land(x, z));
  }
});

test("walks detour around tents, wildlife, guides and fire, even with clear endpoints", () => {
  for (const [x, z] of [...landmarks, ...tents]) {
    assert.ok(!land(x, z));
    assert.deepEqual(walkPath(startPoint, [x, z]), []);
  }
  for (const [from, to] of [
    [
      [-15, -19],
      [-2, -19],
    ],
    [
      [-38, 11],
      [-30, 11],
    ],
    [
      [30, -19],
      [38, -19],
    ],
    [
      [-7, 11],
      [0.85, 11],
    ],
    [
      [-10, -16],
      [-5, -16],
    ],
    [
      [9, -10],
      [15, -10],
    ],
    [
      [-35, -18],
      [-29, -18],
    ],
  ]) {
    assert.ok(!clearLine(from, to));
    const path = walkPath(from, to);
    assert.deepEqual(path.at(-1), to);
    assert.ok(path.length > 1);
    path.forEach((p, i) => assert.ok(clearLine(path[i - 1] ?? from, p)));
  }
  for (const d of discoveries.filter((d) => d.range)) {
    for (const side of [-1, 1]) assert.ok(!land(d.point[0] + side * d.range, d.point[1]));
  }
  assert.match(blockedHint(tents[0]), /tent/);
  assert.match(blockedHint(discoveries[8].point), /red panda/);
});
test("old saves inside obstacles move to a safe viewpoint without losing progress", () => {
  for (const pos of [...landmarks, ...tents]) {
    const old = { ...freshBook(), started: true, seen: [0, 1, 2], favorite: 1, muted: true, pos };
    const loaded = openBook(JSON.stringify(old));
    assert.deepEqual(loaded, { ...old, pos: loaded.pos });
    assert.ok(land(...loaded.pos));
    assert.deepEqual(walkPath(loaded.pos, startPoint).at(-1), startPoint);
  }
});

test("the new valley has clear trails and solid trees, outcrops and lanterns", () => {
  for (const [x, z] of [...trees, ...rocks, ...cairns, ...lanterns]) {
    assert.ok(!land(x, z));
    assert.deepEqual(walkPath(startPoint, [x, z]), []);
  }
  for (const path of trails)
    for (let i = 1; i < path.length; i++) {
      assert.ok(clearLine(path[i - 1], path[i]), path.slice(i - 1, i + 1).join());
    }
  assert.ok(land(42, 32) && land(-42, -32));
  assert.ok(!land(42.1, 32) && !land(-42, -32.1));
});
test("both sets of tracks unlock the ending, in either order", () => {
  assert.equal(campStory([8]), "");
  assert.equal(campStory([9]), "");
  assert.match(campStory([9, 1, 8]), /tails catching the sunset/);
});

test("wildlife responds to either approach and settles once Asha leaves", () => {
  for (const [i, d] of discoveries.entries()) {
    if (d.kind === "Plant") continue;
    const [x, z] = d.point;
    assert.equal(approachSide(i, [x + 6, z], 0), 0);
    assert.equal(approachSide(i, [x + 4, z], 0), 1);
    assert.equal(approachSide(i, [x - 4, z], 0), -1);
    assert.equal(approachSide(i, [x + 6, z], -1), -1);
    assert.equal(approachSide(i, [x - 8, z], 1), 0);
    assert.notEqual(approachSide(i, approach(d.point), 0), 0);
  }
});

test("each mission accepts only its active discovery, including after reloading", () => {
  for (const tara of ["kind", "blunt"])
    for (const biren of ["kind", "blunt"])
      for (const niko of ["kind", "blunt"]) {
        let b = freshBook();
        function check(expected) {
          b = openBook(JSON.stringify(b));
          assert.equal(objective(b).stop, expected);
          for (let i = 0; i < discoveries.length; i++) {
            assert.equal(canVisit(b, i), expected === i);
            if (i !== expected) assert.equal(recordSighting(b, i), b);
          }
          if (expected !== fireStop) assert.equal(completeStop(b, fireStop), b);
        }
        check(12);
        b = talk(b, 0, tara);
        const plant = tara === "kind" ? 10 : 11;
        check(plant);
        b = recordSighting(b, plant);
        check(12);
        b = talk(b, 0, tara);
        check(13);
        b = talk(b, 1, biren);
        check(6);
        b = recordSighting(b, 6);
        assert.equal(b.companion, 6);
        if (biren === "blunt") {
          check(13);
          assert.equal(relationship(b, 1), "Wary");
          b = talk(b, 1, "kind");
        }
        check(boardStop);
        assert.equal(relationship(b, 1), "Trusted friend");
        assert.deepEqual(panels(b), [true, true, false]);
        b = completeStop(b, boardStop);
        check(14);
        b = talk(b, 2, niko);
        const first = niko === "kind" ? 8 : 9;
        check(first);
        b = recordSighting(b, first);
        check(17 - first);
        assert.equal(lanternReady(b), false);
        b = recordSighting(b, 17 - first);
        check(fireStop);
        assert.equal(lanternReady(b), true);
        assert.match(finale(b), /monal.*(blue poppy|deodar cedar)/);
        b = completeStop(b, fireStop);
        check(ridgeStop);
        assert.ok(b.lit);
        b = completeStop(b, ridgeStop);
        check(2);
        b = recordSighting(b, 2);
        check(boardStop);
        b = completeStop(b, boardStop);
        assert.equal(objective(b), null);
        assert.equal(openBook(JSON.stringify(b)).stage, "free");
        for (const i of discoveries.keys()) assert.ok(canVisit(b, i));
      }
});
test("legacy journals keep favourites and earned panels without letting later sightings bypass a task", () => {
  const old = { pos: startPoint, seen: [9, 11, 7, 8], started: true, muted: true, favorite: 9, met: [0, 1] };
  let b = openBook(JSON.stringify(old));
  assert.equal(b.companion, 7);
  assert.equal(b.favorite, 9);
  assert.deepEqual(panels(b), [true, true, false]);
  b = completeStop(b, boardStop);
  b = talk(b, 2, "kind");
  assert.equal(objective(b).stop, 8);
  b = recordSighting(b, 8);
  assert.equal(objective(b).stop, 9);
  assert.deepEqual(b.seen, old.seen);
  assert.equal(openBook(JSON.stringify({ ...old, met: [0, 1, 2], lit: true })).stage, "ridge");
  assert.equal(openBook(JSON.stringify({ ...old, met: [], lit: true })).stage, "tara");
  assert.equal(openBook(JSON.stringify({ ...b, companion: null })).companion, null);
  assert.equal(openBook(JSON.stringify({ ...b, companion: 9 })).companion, null);
});

test("passers-by move and stop to work on reachable trails", () => {
  let seed = 15;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const row of [0, 1, 2]) {
    const move = resident(row, random);
    const first = move(0, startPoint);
    let stopped = false,
      walked = false;
    for (let i = 0; i < 1800; i++) {
      const actor = move(0.1, startPoint);
      assert.ok(land(...actor.pos));
      if (actor.working) stopped = true;
      if (distance(first.pos, actor.pos) > 5) walked = true;
    }
    assert.ok(walked && stopped);
  }
});

test("companions scout only after the investigation and never change the mission", () => {
  const b = { ...freshBook(), companion: 6, seen: [10, 6, 9, 8, 2] };
  assert.deepEqual(compassGoal(b), objective(b));
  const free = { ...b, stage: "free" };
  assert.equal(compassGoal(free).stop, 5);
  assert.equal(compassGoal({ ...free, companion: null }), null);
  assert.equal(compassGoal({ ...free, seen: [...b.seen, 5] }), null);
  assert.equal(objective(free), null);
});

test("replaying a guide keeps discoveries but rewinds only that branch and later story progress", () => {
  const finished = {
    ...freshBook(),
    started: true,
    stage: "free",
    muted: true,
    lit: true,
    pos: approach(landmarks[15]),
    seen: [10, 6, 8, 9, 2],
    favorite: 8,
    replies: { Tara: "kind", Biren: "kind", Niko: "kind" },
    met: [0, 1, 2],
    plant: 10,
    bird: 6,
    companion: 6,
    photo: "data:image/jpeg;base64,AAAA",
  };
  for (const [i, stage] of ["tara", "biren", "niko"].entries()) {
    assert.equal(canReplay(finished, i), true);
    const b = openBook(JSON.stringify(restartBook(finished, i)));
    assert.equal(b.stage, stage);
    assert.equal(b.lit, false);
    assert.equal(b.muted, true);
    assert.deepEqual(b.seen, finished.seen);
    assert.equal(b.favorite, finished.favorite);
    assert.equal(b.photo, finished.photo);
    assert.equal(b.companion, i === 2 ? 6 : null);
    assert.deepEqual(b.met, finished.met.slice(0, i));
    assert.deepEqual(
      Object.keys(b.replies),
      guides.slice(0, i).map((g) => g.name),
    );
    assert.deepEqual(panels(b), [i > 0, i > 1, false]);
    assert.equal(nearbyStop(b.pos), discoveries.length + i);
    assert.ok(land(...b.pos));
    assert.equal(canReplay(b, i), false);
    const other = talk(b, i, "blunt");
    assert.equal(objective(other).stop, [11, 6, 9][i]);
    if (i === 1) assert.equal(recordSighting(other, 6).stage, "trust");
  }
  assert.equal(finished.replies.Biren, "kind");
  assert.deepEqual(openBook(JSON.stringify(restartBook(finished))), { ...freshBook(), muted: true });
});
test("unreached choices cannot be used as shortcuts", () => {
  const b = talk(freshBook(), 0, "kind");
  assert.ok(canReplay(b, 0));
  for (const i of [-1, 1, 2, 3]) {
    assert.equal(canReplay(b, i), false);
    assert.equal(restartBook(b, i), b);
  }
});
