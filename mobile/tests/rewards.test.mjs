import test from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  collect,
  ids,
  level,
  readPassport,
  riverBadges,
  walkBadges,
} from "../src/explorer/rewards.ts";
import { freshBook, kindsSeen, openBook } from "../src/games/outing.ts";

test("Only known badges and supported avatar choices are restored", () => {
  assert.deepEqual(readPassport("{"), blank);
  assert.deepEqual(
    readPassport(
      JSON.stringify({ earned: ["bogus", "leaf", "leaf"], avatar: { animal: "Owl", scarf: "constructor" } }),
    ),
    { ...blank, earned: ["leaf"] },
  );
  const saved = { earned: ["lens", "fire"], avatar: { animal: "Otter", scarf: "Teal" } };
  assert.deepEqual(readPassport(JSON.stringify(saved)), saved);
});
test("Only new accomplishments advance a level. Replays cannot earn it twice", () => {
  const first = collect(blank, ["lens", "lens"]);
  assert.deepEqual(first.fresh, ["lens"]);
  assert.equal(first.promotion, undefined);
  const second = collect(first.passport, ["lens", "leaf"]);
  assert.equal(second.promotion.number, 2);
  assert.equal(collect(second.passport, ["leaf"]), undefined);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => level(i).number),
    [1, 1, 2, 2, 3, 3, 4, 4, 4, 5],
  );
  assert.equal(level(ids.length).next, undefined);
});
test("Mountain badges need distinct groups, a valid favourite or six sightings", () => {
  const read = (seen, favorite = null) => {
    const b = openBook(JSON.stringify({ ...freshBook(), started: true, seen, favorite }));
    return walkBadges(kindsSeen(b).size, b.seen.length, b.favorite);
  };
  assert.deepEqual(read([0, 1, 3]), []);
  assert.deepEqual(read([0, 1, 2]), ["peak"]);
  assert.deepEqual(read([0, 1, 2], 0), ["peak", "fire"]);
  assert.deepEqual(read([0, 1, 2, 3, 4, 5]), ["peak", "wing"]);
  assert.deepEqual(read([0, 1, 2, 3, 4, 5, 6, 8, 10]), ["peak", "wing"]);
  assert.deepEqual(read([0, 1, 2, 3, 4, 4]), []);
});
test("All river project combinations preserve exact habitat and balance requirements", () => {
  assert.deepEqual(riverBadges(Array(8).fill("open")), []);
  assert.deepEqual(riverBadges(["habitat", "open"]), ["fish"]);
  for (let mask = 0; mask < 256; mask++) {
    const projects = Array.from({ length: 8 }, (_, i) => (mask & (1 << i) ? "habitat" : "water"));
    const count = projects.filter((p) => p === "habitat").length;
    const result = riverBadges(projects);
    assert.equal(result.includes("turtle"), count >= 2);
    assert.equal(result.includes("lotus"), count === 4);
    assert.ok(result.includes("boat") && result.includes("fish"));
  }
});
