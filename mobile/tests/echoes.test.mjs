import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approach,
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
  kindsSeen,
  land,
  nearbyStop,
  onBridge,
  openBook,
  startPoint,
  stream,
  walkPath,
} from "../src/games/outing.ts";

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

test("both trails from each guide lead to new field notes, never to another guide", () => {
  const leads = guides.flatMap((guide) => guide.topics.map((topic) => topic.stop));
  assert.deepEqual(
    leads.sort((a, b) => a - b),
    [6, 7, 8, 9, 10, 11],
  );
  for (const i of leads) {
    const [x, z] = discoveries[i].point;
    assert.ok(Math.abs(x) > 12 || Math.abs(z) > 10);
    assert.ok(!land(x, z));
  }
  const book = {
    ...freshBook(),
    started: true,
    pos: approach(discoveries[10].point),
    seen: [6, 8, 10],
    favorite: 8,
  };
  assert.deepEqual(openBook(JSON.stringify(book)), book);
  assert.deepEqual(openBook(JSON.stringify({ ...book, seen: [0, 1, 2, discoveries.length] })), freshBook());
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
  assert.match(campStory([9, 1, 8]), /two tails/);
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
