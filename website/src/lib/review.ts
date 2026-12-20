export type Rating = "again" | "hard" | "good";
export type RecordCard = {
  last: number;
  interval: number;
  misses: number;
  rating: Rating;
  daily?: number;
};
export type History = Record<string, RecordCard>;
export type Study = {
  done: string[];
  saved: string[];
  goal: number;
  history: History;
};
export const fresh = (): Study => ({
  done: [],
  saved: [],
  goal: 3,
  history: {},
});
export function localDay(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export function schedule(
  previous: RecordCard | undefined,
  rating: Rating,
  day: number,
  daily = false,
): RecordCard {
  const success = rating === "good";
  // Repeating the same card today must not multiply the interval.
  const interval = !success
    ? rating === "again"
      ? 1
      : 2
    : previous?.last === day && previous.rating === "good"
      ? previous.interval
      : Math.min(60, Math.max(3, (previous?.interval ?? 0) * 2));
  return {
    last: day,
    interval,
    misses: (previous?.misses ?? 0) + Number(!success),
    rating,
    daily: daily ? day : previous?.daily,
  };
}
export function validStudy(value: unknown): value is Study {
  if (!value || typeof value !== "object") return false;
  const s = value as Study;
  return (
    [s.done, s.saved].every(
      (list) =>
        Array.isArray(list) &&
        list.length <= 500 &&
        list.every(
          (id) => typeof id === "string" && /^[a-z0-9-]{1,160}$/.test(id),
        ),
    ) &&
    Number.isInteger(s.goal) &&
    s.goal >= 1 &&
    s.goal <= 5 &&
    !!s.history &&
    typeof s.history === "object" &&
    !Array.isArray(s.history) &&
    Object.keys(s.history).length <= 2000 &&
    Object.entries(s.history).every(
      ([id, h]) =>
        /^[a-z0-9-]{1,160}:[a-z0-9-]{1,100}:\d$/.test(id) &&
        h &&
        Number.isSafeInteger(h.last) &&
        Number.isInteger(h.interval) &&
        h.interval >= 1 &&
        h.interval <= 60 &&
        Number.isSafeInteger(h.misses) &&
        h.misses >= 0 &&
        (h.daily === undefined || Number.isSafeInteger(h.daily)) &&
        ["again", "hard", "good"].includes(h.rating),
    )
  );
}
export type Question = { prompt: string; answer: string; alternative?: string };
export type Check = {
  id: string;
  exercise: string;
  code: string;
  title: string;
  explanation: string;
  reading: string;
  misconception: string;
  questions: Question[];
};
export type Card = { check: Check; number: number; id: string };
export const cardId = (check: Check, n: number) => check.id + ":" + n;
export function dailyPlan(checks: Check[], study: Study, day: number) {
  const { history, done, goal } = study;
  const today = Object.values(history).filter((h) => h.daily === day).length;
  const practiced = new Set(Object.keys(history).map((id) => id.split(":")[0]));
  const completed = new Set(done);
  const pool = checks.filter(
    (c) => practiced.has(c.exercise) || completed.has(c.exercise),
  );
  const starter = pool.length === 0;
  const candidates = starter
    ? checks.filter((c) => c.exercise === checks[0]?.exercise)
    : pool;
  const due: Card[] = [],
    unseen: Card[] = [];
  const trouble: Card[] = [];
  for (const check of candidates) {
    check.questions.forEach((_, number) => {
      const id = cardId(check, number),
        card = { check, number, id },
        h = history[id];
      if (!h) unseen.push(card);
      else {
        if (h.rating !== "good") trouble.push(card);
        if (h.last + h.interval <= day) due.push(card);
      }
    });
  }
  const priority = (c: Card) => {
    const h = history[c.id];
    return (
      (h.rating === "again" ? 1000 : h.rating === "hard" ? 500 : 0) +
      day -
      h.last -
      h.interval +
      Math.min(20, h.misses)
    );
  };
  due.sort((a, b) => priority(b) - priority(a));
  trouble.sort((a, b) => priority(b) - priority(a));
  const queue: Card[] = [],
    seen = new Set<string>();
  // Mix topics within a day, but never bury overdue work behind new cards.
  const studiedToday = new Set(
    Object.entries(history)
      .filter(([, h]) => h.daily === day)
      .map(([id]) => id.slice(0, id.lastIndexOf(":"))),
  );
  for (const group of [due, unseen]) {
    const extra: Card[] = [];
    for (const c of group) {
      if (seen.has(c.check.id) || studiedToday.has(c.check.id)) extra.push(c);
      else {
        seen.add(c.check.id);
        queue.push(c);
      }
    }
    queue.push(...extra);
  }
  return {
    today,
    starter,
    trouble,
    due: due.length,
    queue: queue.slice(0, Math.max(0, goal - today)),
  };
}
