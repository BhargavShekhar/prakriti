import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";

test(
  "student registration, access controls, publishing and review",
  { skip: !process.env.TEST_DATABASE_URL },
  async (t) => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    const { createExpressApp } = await import("../src/app/index.js");
    const { prisma } = await import("../src/common/db/db.js");
    const server = createExpressApp().listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const base = "http://127.0.0.1:" + address.port + "/api";
    const username = "owl_" + randomUUID().replaceAll("-", "").slice(0, 12);
    let packId: string | undefined;
    t.after(async () => {
      server.close();
      if (packId) await prisma.pack.delete({ where: { id: packId } });
      await prisma.question.deleteMany({ where: { text: username } });
      await prisma.user.deleteMany({ where: { username } });
      await prisma.$disconnect();
    });
    const profile = { name: "Asha", grade: "4", school: "Nature club", username, password: randomUUID() };
    let token = "";
    async function api(path: string, body?: unknown, status = 200, method = body ? "POST" : "GET") {
      const response = await fetch(base + path, {
        method,
        headers: {
          Origin: process.env.BETTER_AUTH_URL!,
          "Content-Type": "application/json",
          ...(token && { Authorization: "Bearer " + token }),
        },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      assert.equal(response.status, status, JSON.stringify(result));
      if (response.headers.has("set-auth-token")) token = response.headers.get("set-auth-token")!;
      return result.data ?? result;
    }
    const { env } = await import("../src/env.js");
    const expo = env.EXPO_WEB_URL ?? (env.NODE_ENV === "development" ? "http://localhost:8081" : null);
    const origins = [env.FRONTEND_URL, ...(expo ? [expo] : [])];
    for (const url of origins) {
      const origin = new URL(url).origin;
      const session = await fetch(base + "/auth/get-session", { headers: { Origin: origin } });
      assert.equal(session.status, 200);
      assert.equal(session.headers.get("access-control-allow-origin"), origin);
      assert.equal(session.headers.get("access-control-allow-credentials"), "true");
      const preflight = await fetch(base + "/auth/sign-in/username", {
        method: "OPTIONS",
        headers: {
          Origin: origin,
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "content-type",
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
    }
    const blocked = await fetch(base + "/auth/get-session", { headers: { Origin: "https://untrusted.invalid" } });
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);
    await api("/ganga", undefined, 401);
    await api("/admin/students", undefined, 401);
    await api("/admin/packs/missing", { isPublished: false }, 401, "PATCH");
    await api("/students/register", { ...profile, isAdmin: true }, 400);
    await api("/students/register", profile, 201);
    assert.ok(token);
    const empty = { revision: 0, projects: [], collected: [] };
    assert.deepEqual(await api("/ganga"), empty);
    await api("/ganga", { ...empty, collected: [0, 0] }, 400);
    await api("/ganga", { ...empty, projects: ["invalid"] }, 400);
    await api("/ganga", { ...empty, userId: "another" }, 400);
    const first = { ...empty, collected: [2, 0] };
    const campaignSave = await api("/ganga", first);
    assert.equal(campaignSave.revision, 1);
    assert.equal((await api("/ganga", first)).conflict, false);
    const conflict = await api("/ganga", { ...empty, collected: [1] });
    assert.equal(conflict.conflict, true);
    assert.deepEqual(conflict.collected, first.collected);
    const next = await api("/ganga", { revision: 1, collected: [], projects: ["water"] });
    assert.equal(next.revision, 2);
    const session = await api("/auth/get-session");
    assert.equal(session.user.username, username);
    assert.equal(session.user.school, profile.school);
    assert.equal(session.user.isAdmin, false);
    assert.match(session.user.email, /@students\.invalid$/);
    await api("/students/register", { ...profile, username: username.toUpperCase() }, 400);
    await api("/admin/quizzes", {}, 403);
    await api("/admin/students", undefined, 403);
    await api("/auth/sign-out", {});
    await api("/admin/students", undefined, 401);
    token = "";
    await api("/auth/sign-in/username", { username: username.toUpperCase(), password: profile.password });
    assert.deepEqual(await api("/ganga"), next);
    const voyage = { revision: 2, projects: ["water", ...Array(7).fill("open")], collected: [30, 126, 241] };
    await api("/ganga", { ...voyage, collected: [0] }, 400);
    await api("/ganga", { ...voyage, collected: [252] }, 400);
    await api("/ganga", voyage);
    assert.deepEqual(await api("/ganga"), { ...voyage, revision: 3 });
    const user = await prisma.user.update({ where: { username }, data: { isAdmin: true } });
    assert.equal(user.grade, "4");
    const question = { text: username, options: ["a", "b"], points: 5, correct: 0 };
    await api("/admin/quizzes", { name: "Test", questions: [{ ...question, correct: 5 }] }, 400);
    const pack = await api("/admin/quizzes", { name: "Test", questions: [question] }, 201);
    packId = (await prisma.pack.findUniqueOrThrow({ where: { slug: pack.slug } })).id;
    const row = await prisma.observation.create({
      data: {
        packId,
        userId: user.id,
        imageKey: username,
        photoType: "WHOLE",
        lat: 25.31556,
        lng: 82.9912,
        accuracyM: 12,
      },
    });
    const observations = await api("/admin/observations");
    assert.equal(observations.find((o: { id: string }) => o.id === row.id).accuracyM, 12);
    const map = "/map?pack=" + pack.slug;
    assert.equal((await api(map)).observations[0].lat, 25.32);
    await api("/admin/observations/" + row.id, { isRare: true }, 200, "PATCH");
    assert.deepEqual((await api(map)).observations, []);
    await prisma.user.update({ where: { username }, data: { isAdmin: false } });
    await api("/admin/observations", undefined, 403);
    assert.equal((await api("/observations"))[0].lat, undefined);
    const { attemptId } = await api("/packs/" + pack.slug + "/attempts", {
      lat: 25.31556,
      lng: 82.9912,
      accuracy: 9,
    });
    assert.deepEqual((await api(map)).quizzes, []);
    const path = "/attempts/" + attemptId;
    const q = (await api(path)).questions[0];
    assert.equal(q.answer, null);
    assert.equal(q.options[0].isCorrect, undefined);
    await api(path + "/answers", { questionId: q.id, optionId: q.options[0].id });
    assert.equal((await api(path + "/finish", {})).score, 5);
    assert.equal((await api("/packs/" + pack.slug + "/leaderboard")).entries[0].name, username);

    const adminPath = "/admin/packs/" + packId;
    const packPath = "/packs/" + pack.slug;
    const isListed = async () => (await api("/packs")).some((p: { id: string }) => p.id === packId);
    await api("/admin/packs", undefined, 403);
    await api(adminPath, { isPublished: false }, 403, "PATCH");
    await prisma.user.update({ where: { username }, data: { isAdmin: true } });
    await api(adminPath, { isPublished: "false" }, 400, "PATCH");
    await api("/admin/packs/missing", { isPublished: false }, 404, "PATCH");
    assert.equal(await isListed(), true);
    await api(adminPath, { isPublished: false }, 200, "PATCH");
    assert.equal(await isListed(), false);
    const hidden = (await api("/admin/packs")).find((p: { id: string }) => p.id === packId);
    assert.equal(hidden.isPublished, false);
    await api(packPath, undefined, 404);
    await api(packPath + "/attempts", {}, 404);
    const saved = await api(path);
    assert.equal(saved.score, 5);
    assert.equal(saved.questions[0].answer.selectedOptionId, q.options[0].id);
    assert.ok(await prisma.observation.findUnique({ where: { id: row.id } }));
    await api(adminPath, { isPublished: true }, 200, "PATCH");
    assert.equal(await isListed(), true);
    assert.equal((await api(packPath + "/attempts", {})).attemptId, attemptId);
  },
);
