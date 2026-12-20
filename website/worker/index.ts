import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins/username";
import { fresh, validStudy } from "../src/lib/review";
import catalog from "./catalog.json";

type Bindings = Cloudflare.ProductionEnv;
const exercises = new Set(Object.values(catalog).flat());
const names = /^[a-z][a-z0-9_]{2,23}$/;
const reserved = new Set([
  "admin",
  "administrator",
  "moderator",
  "root",
  "support",
  "official",
  "ser",
  "oser",
  "sampsn",
  "gabe",
  "system",
  "staff",
]);
const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
const denied = () => fail("Sign in to continue.", 401);

function authFor(env: Bindings, origin: string) {
  return betterAuth({
    database: env.DB,
    baseURL: origin,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [origin],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
    },
    user: { deleteUser: { enabled: true } },
    plugins: [
      username({
        minUsernameLength: 3,
        maxUsernameLength: 24,
        usernameValidator: (name) => names.test(name),
      }),
    ],
    advanced: {
      ipAddress: { disableIpTracking: true },
      useSecureCookies: origin.startsWith("https:"),
    },
    // Requests go through the Worker rate limiter before invoking server APIs.
    rateLimit: { enabled: false },
    logger: { disabled: true },
  });
}
async function bodyOf(
  req: Request,
  max: number,
): Promise<Record<string, unknown> | null> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    max -= value.length;
    if (max < 0) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const obj = JSON.parse(text + decoder.decode());
    return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : null;
  } catch {
    return null;
  }
}
function authResult(result: Response, message: string) {
  if (!result.ok)
    return fail(
      result.status === 429 ? "Too many attempts. Try again later." : message,
      result.status >= 500 ? 503 : result.status,
    );
  const response = reply({ ok: true });
  for (const value of result.headers.getSetCookie())
    response.headers.append("Set-Cookie", value);
  return response;
}
async function handle(request: Request, env: Bindings) {
  const url = new URL(request.url),
    path = url.pathname;
  if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
  const post = request.method === "POST";
  if (!post && request.method !== "GET")
    return fail("Unsupported method.", 405);
  if (
    (url.origin !== env.APP_ORIGIN && url.origin !== env.LEGACY_ORIGIN) ||
    (post && request.headers.get("origin") !== url.origin)
  )
    return fail("Invalid origin.", 403);
  if (
    post &&
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return fail("Expected JSON.", 415);
  const data = post
    ? await bodyOf(request, path === "/api/study" ? 384000 : 10000)
    : {};
  if (!data) return fail("Invalid or oversized request.");
  const headers = request.headers;
  // Each approved host has its own host-only cookies and same-origin checks.
  const auth = authFor(env, url.origin);
  const authArgs = { headers, asResponse: true } as const;
  if (
    post &&
    [
      "/api/register",
      "/api/login",
      "/api/password",
      "/api/delete-account",
    ].includes(path)
  ) {
    const ip = headers.get("CF-Connecting-IP") ?? "local";
    if (!(await env.AUTH_LIMIT.limit({ key: ip })).success)
      return fail("Too many attempts. Try again in a minute.", 429);
    const password = data.password;
    if (
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 128
    )
      return fail("Use 12–128 characters for your password.");
    if (path === "/api/password") {
      if (
        typeof data.next !== "string" ||
        data.next.length < 12 ||
        data.next.length > 128
      )
        return fail("Use 12–128 characters for your new password.");
      return authResult(
        await auth.api.changePassword({
          ...authArgs,
          body: {
            currentPassword: password,
            newPassword: data.next,
            revokeOtherSessions: true,
          },
        }),
        "Could not change password. Check your current password.",
      );
    }
    if (path === "/api/delete-account")
      return authResult(
        await auth.api.deleteUser({ ...authArgs, body: { password } }),
        "Check your password and try again.",
      );
    const name =
      typeof data.username === "string"
        ? data.username.trim().toLowerCase()
        : "";
    if (!names.test(name))
      return fail(
        "Use 3–24 letters, digits or underscores. Start with a letter.",
      );
    if (path === "/api/register") {
      const unavailable = "That username is unavailable.";
      if (reserved.has(name)) return fail(unavailable);
      // Better Auth requires an internal email. This reserved domain cannot receive mail.
      return authResult(
        await auth.api.signUpEmail({
          ...authArgs,
          body: {
            email: name + "@accounts.invalid",
            name,
            username: name,
            password,
          },
        }),
        unavailable,
      );
    }
    return authResult(
      await auth.api.signInUsername({
        ...authArgs,
        body: { username: name, password },
      }),
      "Incorrect username or password.",
    );
  }
  if (post && path === "/api/logout")
    return authResult(await auth.api.signOut(authArgs), "Could not sign out.");
  const session = await auth.api.getSession({ headers });
  const uid = session?.user.id;
  const db = env.DB;
  if (!post && path === "/api/me") {
    if (!session) return reply({ user: null });
    const row = await db
      .prepare("SELECT version,data FROM learning WHERE user_id=?")
      .bind(uid)
      .first<{ version: number; data: string }>();
    return reply({
      user: { id: uid, username: session.user.username },
      version: row?.version ?? 0,
      study: row ? JSON.parse(row.data) : fresh(),
    });
  }
  if (post && path === "/api/study") {
    if (!uid || data.userId !== uid) return denied();
    if (!Number.isSafeInteger(data.version) || !validStudy(data.study))
      return fail("Invalid study record.");
    const { done, saved, goal, history } = data.study;
    const json = JSON.stringify({ done, saved, goal, history });
    const row = await db
      .prepare(
        `INSERT INTO learning(user_id,version,data) VALUES (?,1,?)
  ON CONFLICT(user_id) DO UPDATE SET version=version+1,data=excluded.data WHERE version=? RETURNING version`,
      )
      .bind(uid, json, data.version)
      .first();
    return row
      ? reply(row)
      : fail(
          "Progress changed in another tab. Reload before saving again.",
          409,
        );
  }
  const thread = path.match(/^\/api\/comments\/([a-z0-9-]+)$/)?.[1];
  if (!thread || !exercises.has(thread))
    return fail("Exercise not found.", 404);
  const moderator = uid
    ? !!(await db
        .prepare("SELECT 1 FROM moderators WHERE user_id=?")
        .bind(uid)
        .first())
    : false;
  if (!post) {
    const before = Number(
      url.searchParams.get("before") ?? Number.MAX_SAFE_INTEGER,
    );
    if (!Number.isSafeInteger(before) || before <= 0)
      return fail("Invalid page.");
    const { results } = await db
      .prepare(
        `SELECT c.id, c.body,c.created,u.username,
   (c.user_id=? OR ?) AS removable, EXISTS(SELECT 1 FROM moderators m WHERE m.user_id=c.user_id) AS moderator
   FROM comments c JOIN user u ON c.user_id=u.id
   WHERE exercise=? AND c.id<? ORDER BY c.id DESC LIMIT 21`,
      )
      .bind(uid ?? "", Number(moderator), thread, before)
      .all();
    return reply({ comments: results.slice(0, 20), more: results.length > 20 });
  }
  if (!uid || data.userId !== uid) return denied();
  if (!(await env.WRITE_LIMIT.limit({ key: uid })).success)
    return fail("Slow down and try again in a minute.", 429);
  if (data.action === "post") {
    const text = typeof data.text === "string" ? data.text.trim() : "";
    if (
      !text ||
      text.length > 2000 ||
      /[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(text)
    )
      return fail("Enter 1–2,000 characters of plain text.");
    const result = await db
      .prepare(
        `INSERT INTO comments(exercise,user_id,body) SELECT ?,?,?
    WHERE NOT EXISTS(SELECT 1 FROM comments WHERE user_id=? AND created>unixepoch()-10)`,
      )
      .bind(thread, uid, text, uid)
      .run();
    return result.meta.changes
      ? reply({ ok: true }, 201)
      : fail("Wait ten seconds between comments.", 429);
  }
  if (!Number.isSafeInteger(data.id)) return fail("Invalid comment.");
  if (data.action === "delete") {
    const r = await db
      .prepare(
        "DELETE FROM comments WHERE id=? AND exercise=? AND (user_id=? OR ?)",
      )
      .bind(data.id, thread, uid, Number(moderator))
      .run();
    return r.meta.changes
      ? reply({ ok: true })
      : fail("Comment unavailable.", 404);
  }
  if (data.action === "report") {
    await db
      .prepare(
        "INSERT OR IGNORE INTO reports(comment_id,user_id) SELECT id,? FROM comments WHERE id=? AND exercise=? AND user_id<>?",
      )
      .bind(uid, data.id, thread, uid)
      .run();
    return reply({ ok: true });
  }
  return fail("Unknown action.");
}
export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error({
        event: "api_error",
        kind: error instanceof Error ? error.name : "unknown",
      });
      return fail("The service is unavailable. Please retry.", 503);
    }
  },
} satisfies ExportedHandler<Bindings>;
