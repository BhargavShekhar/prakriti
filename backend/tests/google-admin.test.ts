import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import test from "node:test";

function cookies(response: Response) {
  return response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]).join("; ");
}

test("Google sign-in keeps admin access tied to the selected account", {
  skip: !process.env.TEST_DATABASE_URL,
}, async (t) => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.GOOGLE_CLIENT_ID = "test-client";
  process.env.GOOGLE_CLIENT_SECRET = "test-secret";
  const { createExpressApp } = await import("../src/app/index.js");
  const { auth } = await import("../src/common/db/auth.js");
  const { prisma } = await import("../src/common/db/db.js");
  const { env } = await import("../src/env.js");
  const server = createExpressApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const api = "http://127.0.0.1:" + address.port + "/api";
  const admin = randomUUID();
  const student = randomUUID();
  const email = (id: string) => id + "@example.invalid";
  t.after(async () => {
    server.close();
    await prisma.user.deleteMany({ where: { email: { in: [email(admin), email(student)] } } });
    await prisma.$disconnect();
  });

  // Simulate Google's external responses. Better Auth still handles the redirect,
  // account lookup, database session and cookies used by the Express routes.
  const google = (await auth.$context).socialProviders.find((p) => p.id === "google");
  assert.ok(google);
  t.mock.method(google, "validateAuthorizationCode", async ({ code }: { code: string }) => ({ accessToken: code }));
  t.mock.method(google, "getUserInfo", async ({ accessToken: id }: { accessToken: string }) => ({
    user: { id, name: "Same Name", email: email(id), emailVerified: true },
    data: { sub: id },
  }));

  async function login(id: string) {
    const origin = new URL(env.FRONTEND_URL).origin;
    const start = await fetch(api + "/auth/sign-in/social", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: origin + "/" }),
    });
    assert.equal(start.status, 200);
    const params = new URL((await start.json()).url).searchParams;
    assert.equal(params.get("prompt"), "select_account");
    const state = params.get("state");
    assert.ok(state);
    const callback = await fetch(api + "/auth/callback/google?" + new URLSearchParams({ state, code: id }), {
      redirect: "manual",
      headers: { Cookie: cookies(start) },
    });
    assert.equal(callback.headers.get("location"), origin + "/");
    return { Cookie: cookies(callback) };
  }

  async function check(headers: { Cookie: string }, id: string, expected: boolean) {
    const session = await fetch(api + "/auth/get-session?disableCookieCache=true", { headers });
    const { user } = await session.json();
    assert.equal(user.email, email(id));
    assert.equal(user.isAdmin, expected);
    assert.equal((await fetch(api + "/admin/packs", { headers })).status, expected ? 200 : 403);
  }

  const initial = await login(admin);
  await check(initial, admin, false);
  await prisma.user.update({ where: { email: email(admin) }, data: { isAdmin: true } });
  await check(initial, admin, true);
  const returning = await login(admin);
  await check(returning, admin, true);
  await check(await login(student), student, false);
  await prisma.user.update({ where: { email: email(admin) }, data: { isAdmin: false } });
  await check(returning, admin, false);
});
