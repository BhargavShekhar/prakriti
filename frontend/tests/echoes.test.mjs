import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approach,
  camp,
  discoveries,
  freshBook,
  kindsSeen,
  land,
  onBridge,
  openBook,
  startPoint,
  stream,
  walkPath,
} from "../src/features/echoes/outing.ts";

test("the fixed camera walk can reach every subject in either direction across the stream", () => {
  const stops = [startPoint, approach(camp), ...discoveries.map((d) => approach(d.point))];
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
