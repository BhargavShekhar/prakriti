// Drive the Expo web export or local development server with touch events. No external requests
// or accounts are used. See PARITY.md for the export and browser setup.
import { chromium } from "playwright-core";
import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import { campaign, missions, newVoyage } from "../src/games/campaign.ts";
import { channel, pipeBoard, turn, stepsBetween } from "../src/games/puzzles.ts";
import { discoveries } from "../src/games/outing.ts";

// Metro enables Reanimated's development-only validation, unlike a release export.
const metro = process.env.EXPO_FLOW_METRO === "1";
const origin = metro ? "http://localhost:8081" : "http://localhost:8080";
const root = path.resolve(process.env.EXPO_FLOW_BUILD || ".expo/check/verified");
if (!metro) assert.ok(fs.existsSync(path.join(root, "index.html")), "Export Expo web first");
const browser = await chromium.launch({ chromiumSandbox: true, executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
  hasTouch: true,
});
// Expo web creates detached audio elements, so track playback outside the DOM.
await page.addInitScript(() => {
  window.gameAudio = new Set();
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    window.gameAudio.add(this);
    return play.call(this);
  };
});
async function leaveGame() {
  assert.ok(await page.evaluate(() => [...window.gameAudio].some((el) => el.loop && !el.paused)));
  await click("All games");
  await text("Echoes of the Mountains").waitFor();
  await page.waitForFunction(() => [...window.gameAudio].every((el) => el.paused && !el.hasAttribute("src")));
  await page.evaluate(() => window.gameAudio.clear());
}
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on("console", (message) => {
  if (/\[Reanimated\].*(dependency array|Selected easing)/.test(message.text())) {
    errors.push(message.text());
    console.error(message.text());
  }
});
page.setDefaultTimeout(7000);
let progress = { revision: 0, ...newVoyage() },
  fault = "retry";
const pack = { name: "Himalayas", slug: "mountain", description: "Discover life in the mountains." };
const fixture = {
  packs: [pack],
  observations: [
    {
      id: "test-image",
      nameGuess: "Fern",
      pack,
      photoType: "WHOLE",
      category: "PLANT",
      createdAt: "2026-01-01",
      imageUrl: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
    },
  ],
  "check-in": { status: "DONE", questions: [] },
  "me/attempts": [{ packSlug: pack.slug, attemptId: "test", status: "IN_PROGRESS", score: 0 }],
  "attempts/test": {
    pack,
    status: "IN_PROGRESS",
    score: 0,
    maxScore: 2,
    questions: ["First", "Second"].map((id) => ({
      id,
      text: id + " question",
      options: [
        { id: "1", text: "Flower" },
        { id: "2", text: "Frond" },
      ],
      answer: null,
    })),
  },
  map: {
    observations: [{ lat: 22, lng: 75, count: 2, byCategory: { BIRD: 2 } }],
    quizzes: [{ lat: 22, lng: 75, count: 4 }],
  },
};
await page.route("**/*", async (route) => {
  const req = route.request(),
    u = new URL(req.url());
  if (u.pathname.startsWith("/api/")) {
    const key = u.pathname.slice(5);
    const headers = {
      "access-control-allow-origin": origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "Content-Type",
    };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    let data = fixture[key];
    if (key === "ganga") {
      if (req.method() === "POST") {
        const next = req.postDataJSON();
        assert.equal(next.revision, progress.revision);
        if (fault === "retry") {
          fault = "";
          return route.fulfill({ status: 503, json: { message: "Unavailable" }, headers });
        }
        if (fault === "conflict") {
          fault = "";
          progress = { ...progress, revision: progress.revision + 1 };
          return route.fulfill({ json: { data: { ...progress, conflict: true } }, headers });
        }
        progress = { ...next, revision: next.revision + 1 };
      }
      data = progress;
    }
    if (key === "attempts/test/answers" && req.method() === "POST") {
      const { questionId, optionId } = req.postDataJSON();
      const attempt = fixture["attempts/test"];
      const q = attempt.questions.find((item) => item.id === questionId);
      assert.equal(q.answer, null);
      data = q.answer = {
        isCorrect: optionId === "2",
        pointsAwarded: 1,
        correctOptionId: "2",
        selectedOptionId: optionId,
        explanation: "Look for the curl.",
      };
      attempt.score++;
    }
    if (key === "attempts/test/finish" && req.method() === "POST")
      fixture["me/attempts"][0].status = fixture["attempts/test"].status = "FINISHED";
    return route.fulfill({
      headers,
      json: key === "auth/get-session" ? { user: { name: "Asha", id: "student" } } : { data },
    });
  }
  if (u.origin !== origin) return route.abort();
  if (metro) return route.continue();
  const file = path.resolve(root, "." + decodeURIComponent(u.pathname === "/" ? "/index.html" : u.pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
  return route.fulfill({ path: file });
});
const text = (t) => page.getByText(t, { exact: true }).first(),
  click = (t) => text(t).tap(),
  button = (name) => page.getByRole("button", { name, exact: typeof name === "string" }).first();
const captured = new Set();
async function snap(name) {
  if (!process.env.FLOW_SHOTS || captured.has(name)) return;
  captured.add(name);
  await page.waitForTimeout(260);
  await page.screenshot({ path: path.join(process.env.FLOW_SHOTS, name + ".png") });
}
async function checkFullscreen(mapId) {
  const map = page.getByTestId(mapId);
  const normal = await map.boundingBox();
  await button("Enter fullscreen").tap();
  await button("Exit fullscreen").waitFor();
  await page.waitForFunction(
    ({ mapId, height }) => document.querySelector(`[data-testid="${mapId}"]`).getBoundingClientRect().height > height,
    { mapId, height: normal.height },
  );
  await snap("fullscreen-" + mapId);
  const outside = await page.getByRole("button").evaluateAll((buttons) =>
    buttons.filter((button) => {
      const rect = button.getBoundingClientRect();
      return rect.left < -1 || rect.top < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1;
    }).map((button) => button.ariaLabel || button.textContent),
  );
  assert.deepEqual(outside, [], "fullscreen controls fit inside the window");
}
async function exitFullscreen() {
  await button("Exit fullscreen").tap();
  await button("Enter fullscreen").waitFor();
  await page.waitForFunction(() => !document.fullscreenElement);
}
async function checkWave(reduced) {
  const paw = page.getByTestId("guide-paw");
  await button(/Tap for another field tip/).tap();
  await text(/Look under a leaf/).waitFor();
  const samples = await paw.evaluate(async (node) => {
    const frames = new Set();
    const start = performance.now();
    do {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      frames.add(getComputedStyle(node).transform);
    } while (performance.now() - start < 620);
    return frames.size;
  });
  assert.equal(
    samples > 1,
    !reduced,
    `Mascot transform had ${samples} distinct frames, reduced motion ${reduced}`,
  );
}
async function drag(item, target) {
  await item.scrollIntoViewIfNeeded();
  const rect = await item.boundingBox(),
    end = await target.boundingBox();
  const from = [rect.x + rect.width / 2, rect.y + rect.height / 2];
  const to = [end.x + end.width / 2, end.y + end.height / 2];
  const client = await page.context().newCDPSession(page);
  for (let i = 0; i <= 10; i++) {
    const x = from[0] + ((to[0] - from[0]) * i) / 10,
      y = from[1] + ((to[1] - from[1]) * i) / 10;
    await client.send("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      touchPoints: [{ x, y }],
    });
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
}
async function playTask(stage, task) {
  const { type, ids } = task;
  await button("Hint").tap();
  await click("Back to the river");
  await snap(type);
  if (type === "clean" || type === "rush") {
    if (type === "rush") {
      await click("Start timer");
      await button("Hint").tap();
      await click("Back to the river");
      await button("Boat").tap();
      await click("Continue");
      await click("Untimed");
    }
    if (stage === 0) {
      await button("Cut fishing net").tap();
      await text("Choose cutters for the net.").waitFor();
      await button(/^Collect /).tap();
      await click("Not saved · Retry");
      await text("Saved").waitFor();
    }
    for (const [label, tool] of [
      [/^Collect /, "Gloves"],
      ["Cut fishing net", "Cutters"],
    ]) {
      await click(tool);
      while (await button(label).count()) await button(label).tap();
    }
  } else if (type === "rescue") {
    await button("Knot 2").tap();
    await text("Cut knot 1 next.").waitFor();
    for (let i = 1; i <= 6; i++) await button("Knot " + i).tap();
  } else if (type === "sort") {
    if (stage === 0) {
      const token = page.getByTestId("sort-item");
      await drag(token, button("Metal"));
      await text("Look for plastic.").waitFor();
      await drag(token, button("Plastic"));
      await text("1/3 sorted").waitFor();
    }
    for (let i = stage === 0 ? 1 : 0; i < ids.length; i++)
      await click(["Plastic", "Metal", "Mixed", "Plastic", "Mixed", "Metal"][(i + stage) % 6]);
  } else if (type === "signal") {
    await click("Step by step");
    const seq = [];
    for (let i = 1; i <= 3 + Math.floor(stage / 2); i++) {
      const cue = await page
        .getByText(new RegExp("Signal " + i + " of"))
        .first()
        .innerText();
      seq.push(cue.match(/Buoy (\d)/)[1]);
      await click(i === 3 + Math.floor(stage / 2) ? "My turn" : "Next signal");
    }
    await button("Buoy " + ((Number(seq[0]) % 4) + 1)).tap();
    await click("Step by step");
    for (let i = 1; i < seq.length; i++) await click("Next signal");
    await click("My turn");
    for (const n of seq) await button("Buoy " + n).tap();
  } else if (type === "pipes") {
    const solution = {
      1: [6, 10, 12, 9, 5, 3, 3, 5, 9],
      4: [5, 3, 9, 12, 5, 6, 3, 10, 9],
      7: [6, 12, 5, 9, 5, 6, 10, 3, 9],
    }[stage];
    const board = pipeBoard(stage);
    await click("Reset pipes");
    for (let i = 0; i < 9; i++)
      while (board[i] !== solution[i] && (await button(/^Rotate pipe/).count())) {
        await page
          .getByRole("button", { name: /^Rotate pipe/ })
          .nth(i)
          .tap();
        board[i] = turn(board[i]);
      }
  } else if (type === "route") {
    const { nets, moves } = channel(stage),
      queue = [[5]];
    await click("Reset route");
    while (queue.length) {
      const route = queue.shift(),
        at = route.at(-1);
      if (at === 9) {
        if (stage === 3) {
          await drag(page.getByTestId("swipe-turtle"), button(/at row 1, column 1. Move here/));
          await text("5 moves left").waitFor();
          // Separate the next tap from the browser’s post-swipe click suppression.
          await page.waitForTimeout(450);
        }
        for (const i of route.slice(stage === 3 ? 2 : 1))
          await button(
            new RegExp("at row " + (1 + Math.floor(i / 5)) + ", column " + (1 + (i % 5)) + ". Move here"),
          ).tap();
        break;
      }
      if (route.length > moves) continue;
      for (let j = 0; j < 15; j++)
        if (!nets.includes(j) && !route.includes(j) && stepsBetween(at, j, 5) === 1)
          queue.push([...route, j]);
    }
  } else if (type === "trace") {
    let candidates = Array.from({ length: 16 }, (_, i) => i);
    for (const i of [0, 3]) {
      const cell = "row 1, column " + (i + 1);
      await button("Sample " + cell).tap();
      if (!(await button(/^Sample /).count())) return;
      const reading = await page
        .getByText(new RegExp(cell + ". Leak is"))
        .first()
        .innerText();
      candidates = candidates.filter(
        (n) => stepsBetween(i, n, 4) === Number(reading.match(/Leak is (\d)/)[1]),
      );
    }
    assert.equal(candidates.length, 1);
    const n = candidates[0];
    await button("Sample row " + (1 + Math.floor(n / 4)) + ", column " + (1 + (n % 4))).tap();
  }
}
try {
  await page.goto(origin, { timeout: 60000 });
  await text("Explore & Play").waitFor();
  await snap("home");
  await button("My badges and avatar").tap();
  await text("1 of 9 earned").waitFor();
  await snap("collection");
  await button(/Keen eye, locked/).tap();
  await text("How to earn this badge").waitFor();
  await button("Close").tap();
  await button(/Edit avatar/).tap();
  await button("Owl").tap();
  await button("Berry scarf").tap();
  await snap("editor");
  await click("Save avatar");
  await checkWave(true);
  await page.reload();
  await button("My account").tap();
  await button("Edit avatar, Owl, Berry scarf").waitFor();
  await click("Home");
  console.log("Historical badge, guide tips and avatar persistence passed");
  await page.setViewportSize({ width: 320, height: 640 });
  await snap("small-home");
  await click("My guess · Fern");
  await click("Close photo");
  await click("Home");
  await click("Add photo");
  await text("New discovery").waitFor();
  await click("Home");
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Himalayas");
  await click("Frond");
  await button("Question 2, unanswered").tap();
  await click("Quizzes");
  await click("Himalayas");
  await button("Question 1, selected, not checked").tap();
  await click("Check answer");
  await click("Next question");
  await click("Frond");
  await click("Check answer");
  await click("Finish quiz");
  await text("Quiz complete!").waitFor();
  await text("Level 2 · Sprout").waitFor();
  await snap("award");
  await click("Back to quizzes");
  await text("Level 2 · Sprout").waitFor({ state: "hidden" });
  await click("Home");
  await click("Map");
  await click("List map areas (1)");
  await text("Area 1 · 2 finds · 4 quiz attempts").waitFor();
  await click("Home");
  console.log("Quiz draft, review and aggregated area list passed");
  await click("Echoes of the Mountains");
  await click("Read story");
  await click("Next");
  await text("Two sets of tracks").waitFor();
  await click("Previous");
  await click("Skip");
  await snap("walk");
  await button("Mute sound").tap();
  await button("Enable sound").tap();
  await page.setViewportSize({ width: 320, height: 568 });
  await snap("small-walk");
  const soundRect = await button("Mute sound").boundingBox();
  const pauseRect = await button("Pause").boundingBox();
  assert.equal(soundRect.y, pauseRect.y, "small phone toolbar stays on one line");
  await checkFullscreen("meadow-map");
  await button("Field guide").tap();
  await click("Tara");
  await click("Where’s the blue?");
  await page.getByText("Skyglass Hollow", { exact: false }).first().waitFor();
  await snap("guide-chat");
  await click("Follow the trail");
  await text(discoveries[10].replies[0]).waitFor();
  await snap("poppy");
  await button("Skip").tap();
  await button("Field guide").tap();
  await page.getByText("1 of 12 sightings", { exact: false }).first().waitFor();
  await click("Trail map");
  await snap("trail-map");
  await button("Walk to Niko on map").tap();
  await text("Into the trees").waitFor();
  await button("Skip").tap();
  await button("Pause").tap();
  await click("Resume walk");
  await exitFullscreen();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [i, d] of discoveries.entries()) {
    await click("Field guide");
    await click(d.name);
    // The poppy was already recorded with Skip. Revisiting opens its note.
    if (i !== 10) {
      await text(d.replies[0]).waitFor({ timeout: 15000 });
      await snap("question");
      await click(d.replies[i === 0 ? 1 : d.answer]);
    }
    await page.getByText(d.fact, { exact: false }).first().waitFor();
    if (i < 2) await click("Keep exploring");
  }
  await click("Walk to camp");
  await click("Fern");
  await text("Our field page").waitFor();
  await snap("camp");
  await click("Back to the meadow");
  await text("Campfire").waitFor();
  await text("Following the fireflies…").waitFor({ state: "hidden" });
  const map = page.getByTestId("meadow-map");
  const { width: mapWidth, height: mapHeight } = await map.boundingBox();
  // Tap the orange tent just above Asha, clear of the campfire marker.
  await map.tap({ position: { x: mapWidth * 0.48, y: mapHeight * 0.39 } });
  await text("Walk around the tent.").waitFor();
  await leaveGame();
  await click("Echoes of the Mountains");
  await click("Field guide");
  await text("My favourite was the fern.").waitFor();
  await button("Pause").tap();
  await click("Restart nature walk");
  await click("Cancel");
  await click("Resume walk");
  await click("All games");
  console.log("All twelve encounters, favourite, restore and cancel reset passed");
  await click("Save the Ganga");
  await text("Getting the boat ready…").waitFor();
  await text("Start tasks").waitFor();
  await snap("river");
  await page.setViewportSize({ width: 320, height: 568 });
  await checkFullscreen("river-map");
  await click("Start tasks");
  await button("Cutters").tap();
  await exitFullscreen();
  await text("Tap the green fishing nets. Use Gloves for loose litter.").waitFor();
  await button("Boat").tap();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [stage, mission] of missions.entries()) {
    if (stage) {
      await click("Set course");
      await click(stage + 1 + " · " + mission.name);
    }
    if (stage === 3) await page.setViewportSize({ width: 320, height: 640 });
    if (stage === 4) await page.setViewportSize({ width: 768, height: 1024 });
    if (stage === 5) await page.setViewportSize({ width: 390, height: 844 });
    if (stage === 3 || stage === 4) await checkFullscreen("river-map");
    await click("Start tasks");
    for (let i = 0; i < 3; i++) {
      const task = campaign(progress).stops[stage].current;
      assert.equal(task.step, i);
      await playTask(stage, task);
      await text("Saved").waitFor();
    }
    const project = stage % 2 ? "water" : "habitat";
    if (stage === 0) {
      fault = "conflict";
      await click(mission[project]);
      await text("Another device saved first. We opened that save for you.").waitFor();
      assert.equal(await page.getByText("First ripple", { exact: true }).count(), 0);
      await click("Continue");
    }
    await click(mission[project]);
    await text("Saved").waitFor();
    assert.equal(progress.projects[stage], project);
    if (stage === 3 || stage === 4) await exitFullscreen();
    console.log(mission.name + " passed");
  }
  await text("River Guardian!").waitFor();
  assert.equal(campaign(progress).health, 100);
  await click("Play again");
  await click("Keep save");
  await click("Play again");
  await click("Replace save");
  await text("Saved").waitFor();
  assert.deepEqual(progress.projects, newVoyage().projects);
  console.log("All 24 tasks, save retry, conflict, victory and restart passed");
  await click("Set course");
  await click("Sail to plastic bottle · 1");
  await text("11 afloat").waitFor();
  await text("Saved").waitFor();
  assert.ok(progress.collected.includes(240));
  await leaveGame();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await button("My account").tap();
  await text("9 of 9 earned").waitFor();
  await checkWave(false);
  await snap("all-badges");
  await click("Home");
  await click("Echoes of the Mountains");
  await click("Field guide");
  await click("Common kingfisher");
  await text("Keep exploring").waitFor({ timeout: 15000 });
  await click("All games");
  await click("Save the Ganga");
  await click("Start tasks");
  await page.waitForTimeout(900);
  await snap("animated-cleanup");
  console.log("Drift pickup, animated crossing and cleanup passed");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(0, 900));
  await snap("failure");
  throw e;
} finally {
  await browser.close();
}
