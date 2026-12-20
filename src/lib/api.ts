export type User = { id: string; username: string };
export async function api<T = unknown>(
  path: string,
  body?: unknown,
): Promise<T> {
  const r = await fetch(
    "/api/" + path,
    body === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Accounts and comments need the Cloudflare service.");
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed. Please retry.");
  return data;
}
export const reason = (error: unknown) =>
  error instanceof Error ? error.message : "Please try again.";
