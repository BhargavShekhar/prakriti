import test from "node:test";
import assert from "node:assert/strict";
import { questionIndex, recordChoice, resumeFirst, uncheckedPick } from "../src/features/quiz/drafts.ts";
import { discoveryLabel, journalLink } from "../src/features/observe/journal.ts";

const questions = ["fern", "river", "bird"].map(id => ({
  id, options: [{ id: "A" }, { id: "B" }], answer: null,
}));

test("jumping between questions retains independent unchecked choices", () => {
  let draft = recordChoice(undefined, "fern", "B");
  draft = recordChoice(draft, "river", "A");
  draft = recordChoice(draft, "fern");
  assert.equal(uncheckedPick(questions[0], draft), "B");
  assert.equal(uncheckedPick(questions[1], draft), "A");
  assert.equal(uncheckedPick(questions[2], draft), undefined);
  assert.equal(uncheckedPick({ ...questions[0], options: [{ id: "A" }] }, draft), undefined);
  assert.equal(uncheckedPick({ ...questions[0], answer: { selectedOptionId: "A" } }, draft), undefined);
});

test("resume honours a valid question link, then the last open question, then the first unchecked one", () => {
  const draft = recordChoice(undefined, "bird", "B");
  assert.equal(questionIndex(questions, "2", draft), 1);
  for (const invalid of [null, "0", "-1", "1.5", "4", "abc"]) {
    assert.equal(questionIndex(questions, invalid, draft), 2);
  }
  const checked = questions.map(q => ({ ...q, answer: { selectedOptionId: "A" } }));
  assert.equal(questionIndex([checked[0], questions[1], checked[2]], null, draft), 1);
  assert.equal(questionIndex(checked, null, draft), 2);
});

test("unfinished packs come first without mutating the shared pack list", () => {
  const packs = ["new", "active", "done", "active2"].map(slug => ({ slug }));
  const attempts = new Map([
    ["active", { status: "IN_PROGRESS" }], ["done", { status: "FINISHED" }], ["active2", { status: "IN_PROGRESS" }],
  ]);
  assert.deepEqual(resumeFirst(packs, attempts).map(p => p.slug), ["active", "active2", "new", "done"]);
  assert.equal(packs[0].slug, "new");
});

test("journal titles distinguish tentative names, known categories and missing data", () => {
  assert.deepEqual(discoveryLabel({ nameGuess: " Kingfisher ", category: "BIRD" }, "PLANT"),
    { title: "My guess · Kingfisher", category: "Bird" });
  assert.equal(discoveryLabel({ nameGuess: "  " }, "BIRD").title, "Bird · Name unknown");
  assert.equal(discoveryLabel({ category: "FUNGI" }).title, "Fungi · Name unknown");
  assert.equal(discoveryLabel({ category: "UNRECOGNISED" }).title, "Discovery · Name unknown");
  assert.equal(discoveryLabel({}).title, "Discovery · Name unknown");
});

test("a journal link identifies only the chosen entry", () => {
  const id = "leaf & #4/+";
  const link = new URL(journalLink(id), "https://example.test/");
  assert.equal(link.pathname, "/journal");
  assert.deepEqual([...link.searchParams], [["entry", id]]);
});
