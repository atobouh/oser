import { toolchain } from "./toolchain";
import { workspace } from "./workspaces";
import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins/username";
import catalog from "./catalog.json";

type Bindings = Cloudflare.ProductionEnv | Cloudflare.StagingEnv;
const exercises = new Set(catalog);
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
const reply = (value: unknown, status = 200, retry = 60) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      ...(status === 429 ? { "Retry-After": String(retry) } : {}),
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
function withCookies(response: Response, headers: Headers) {
  for (const value of headers.getSetCookie())
    response.headers.append("Set-Cookie", value);
  return response;
}
function authResult(result: Response, message: string) {
  if (!result.ok)
    return fail(
      result.status === 429 ? "Too many attempts. Try again later." : message,
      result.status >= 500 ? 503 : result.status,
    );
  return withCookies(reply({ ok: true }), result.headers);
}
// The edge sets CF-Connecting-IP. Never trust a client-supplied forwarding chain.
// Each anonymous budget is separate so a burst of reads cannot block a sign-in.
const limited = (retry = 60) =>
  reply({ error: "Too many requests. Please try again shortly." }, 429, retry);
const automated =
  /\b(?:GPTBot|ClaudeBot|Claude-SearchBot|CCBot|Bytespider|Amazonbot|Applebot-Extended|Meta-ExternalAgent|Google-Extended|OAI-SearchBot|PerplexityBot|Diffbot|cohere-ai)\b/i;
const parts = new Set([
  "/compiler-a.bin",
  "/compiler-b.bin",
  "/rust/rustc-v7.wasm.bin",
  "/rust/sysroot-v7.bundle.bin",
]);
const downloads = new Set([
  "/playground.wasm",
  "/rust/rustc-v7.wasm",
  "/rust/sysroot-v7.bundle",
]);

async function handle(request: Request, env: Bindings) {
  const url = new URL(request.url),
    path = url.pathname;
  if (parts.has(path)) return fail("Not found.", 404);
  const api = path.startsWith("/api/");
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  // This only filters self-identified crawlers. Enforce budgets independently.
  if (
    (api || downloads.has(path)) &&
    automated.test(request.headers.get("User-Agent") ?? "")
  )
    return fail("Automated access is disabled here.", 403);
  if (!api) {
    if (!("ASSETS" in env)) return fail("Not found.", 404);
    if (
      downloads.has(path) &&
      !(await env.TOOLCHAIN_LIMIT.limit({ key: ip + ":" + path })).success
    )
      return limited();
    return toolchain(request, env.ASSETS);
  }
  const post = request.method === "POST";
  if (!post && request.method !== "GET")
    return fail("Unsupported method.", 405);
  if (
    url.origin !== env.APP_ORIGIN ||
    (post && request.headers.get("origin") !== url.origin)
  )
    return fail("Invalid origin.", 403);
  if (
    post &&
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return fail("Expected JSON.", 415);
  const sync = path === "/api/workspace";
  const accountAction =
    post &&
    [
      "/api/register",
      "/api/login",
      "/api/password",
      "/api/delete-account",
    ].includes(path);
  // Bound work before reading request bodies, initializing auth or hitting D1.
  if (sync) {
    if (!(await env.SYNC_EDGE_LIMIT.limit({ key: ip })).success)
      return limited(10);
  } else if (accountAction) {
    if (
      path === "/api/register" &&
      !(await env.REGISTER_LIMIT.limit({ key: ip })).success
    )
      return limited();
    if (!(await env.AUTH_LIMIT.limit({ key: ip })).success)
      return fail("Too many attempts. Try again in a minute.", 429);
  } else if (post) {
    if (!(await env.POST_LIMIT.limit({ key: ip })).success) return limited();
  } else {
    const key = (path === "/api/me" ? "session:" : "public:") + ip;
    if (!(await env.READ_LIMIT.limit({ key })).success) return limited();
  }
  const data = post && !sync ? await bodyOf(request, 10000) : {};
  if (!data) return fail("Invalid or oversized request.");
  const headers = request.headers;
  if (!env.BETTER_AUTH_SECRET) return fail("Service unavailable.", 503);
  const auth = authFor(env, url.origin);
  const authArgs = { headers, asResponse: true } as const;
  if (accountAction) {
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
  if (!post && path === "/api/me") {
    const { response: session, headers: cookies } = await auth.api.getSession({
      headers,
      returnHeaders: true,
    });
    const user = session
      ? { id: session.user.id, username: session.user.username }
      : null;
    return withCookies(reply({ user }), cookies);
  }
  const thread = path.match(/^\/api\/comments\/([a-z0-9-]+)$/)?.[1];
  if (!sync && (!thread || !exercises.has(thread)))
    return fail("Exercise not found.", 404);
  const session = await auth.api.getSession({
    headers,
    query: { disableRefresh: true },
  });
  const uid = session?.user.id;
  const db = env.DB;
  if (sync) {
    if (!uid) return denied();
    if (!post && !(await env.SYNC_READ_LIMIT.limit({ key: uid })).success)
      return limited(10);
    let change = null;
    if (post) {
      if (!(await env.SYNC_LIMIT.limit({ key: uid })).success)
        return fail("Sync rate limit reached.", 429);
      change = await bodyOf(request, 1504096);
      if (!change) return fail("Invalid or oversized workspace item.", 413);
      if (change.userId !== uid) return denied();
    }
    return workspace(
      db,
      uid,
      exercises,
      url.searchParams.get("item"),
      change,
      reply,
    );
  }
  if (post) {
    if (!uid || data.userId !== uid) return denied();
    if (!(await env.WRITE_LIMIT.limit({ key: uid })).success)
      return fail("Slow down and try again in a minute.", 429);
  }
  const moderator =
    uid && (!post || data.action === "delete")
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
  if (!uid) return denied();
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
    WHERE NOT EXISTS(SELECT 1 FROM comments WHERE user_id=? AND
      (created>unixepoch()-10 OR (created>unixepoch()-600 AND body=?)))`,
      )
      .bind(thread, uid, text, uid, text)
      .run();
    return result.meta.changes
      ? reply({ ok: true }, 201)
      : reply(
          {
            error:
              "Wait ten seconds between comments. Repeated text is limited to once every ten minutes.",
          },
          429,
          10,
        );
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
