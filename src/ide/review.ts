import type { Exercise } from "./catalog";

export type Rating = "again" | "hard" | "good";
export type Recall = {
  updated: number;
  saved?: boolean;
  rating?: Rating;
  last?: number;
  interval?: number;
  misses: number;
  daily?: number;
};
export type Ratings = Record<string, Recall>;
export type Card = {
  exercise: string;
  key: string;
  topic: string;
  prompt: string;
  answer: string;
  explanation: string;
  reading: string;
  misconception?: string;
  alternative?: string;
  context?: string;
};

// Match the authored HTML produced by article() and markdown.ts. The workshop
// and standalone docs share the same questions, including editorial changes.
const plain = (s: string) =>
  s
    .replace(/<[^>]*>/g, "")
    .trim()
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");

// Question order and project URLs can change without moving someone's ratings.
function promptKey(prompt: string) {
  let hash = 0;
  for (const char of prompt)
    hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return hash.toString(36);
}

export function questions(page: Exercise): Card[] {
  const cards: Card[] = [];
  const concepts = [
    ...page.body.matchAll(/<li id="use-([^"]+)">([\s\S]*?)<\/li>/g),
  ].map((m) => {
    const [, title, explanation, reading] =
      m[2].match(
        /^<p><strong>(.+?)<\/strong><\/p>\s*<p>(.*?)(?:<br>|<\/p>\s*<p>)(<strong>.*?)<\/p>/s,
      ) ?? [];
    return {
      key: m[1],
      start: m.index,
      end: m.index + m[0].length,
      title: plain(title ?? ""),
      explanation,
      reading,
    };
  });
  for (const block of page.body.matchAll(
    /<details class="review">(.*?)\n\s*<\/details>/gs,
  )) {
    // Some Markdown lists end just before the final concept's indented check.
    const previous = concepts.findLast((c) => c.start < block.index);
    const concept =
      previous &&
      (block.index < previous.end ||
        page.body.slice(0, block.index).endsWith("\n   "))
        ? previous
        : undefined;
    const mistake = block[1].match(
      /<strong>Common misconception<\/strong> (.*?)<\/p>/,
    )?.[1];
    const misconception = mistake
      ? plain(mistake).replace(/^“|”$/g, "")
      : undefined;
    let firstPrompt = "";
    for (const q of block[1].matchAll(
      /<details class="question"><summary>([^<]+)<\/summary><p class="answer"><b>Answer<\/b> ([^<]+)<\/p>/g,
    )) {
      const prompt = plain(q[1]);
      cards.push({
        exercise: page.thread,
        key: (concept?.key ?? "exercise") + ":" + promptKey(prompt),
        topic: concept?.title ?? page.title,
        prompt,
        answer: plain(q[2]),
        explanation: concept?.explanation ?? "",
        reading:
          concept?.reading ??
          concepts
            .map((c) => c.reading)
            .filter(Boolean)
            .join("<br>"),
        misconception,
        alternative: !firstPrompt ? misconception : undefined,
        context: firstPrompt || undefined,
      });
      firstPrompt ||= prompt;
    }
  }
  return cards;
}

export function localDay(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

export function schedule(
  previous: Recall | undefined,
  rating: Rating,
  day: number,
  daily = false,
): Recall {
  // A repeat on the same day must not multiply the recall interval.
  const interval =
    rating === "again"
      ? 1
      : rating === "hard"
        ? 2
        : previous?.last === day && previous.rating === "good"
          ? previous.interval!
          : Math.min(60, Math.max(3, (previous?.interval ?? 0) * 2));
  return {
    ...previous,
    rating,
    interval,
    last: day,
    updated: Date.now(),
    misses: (previous?.misses ?? 0) + Number(rating !== "good"),
    daily: daily ? day : previous?.daily,
  };
}

export function isDue(entry: Recall, day: number) {
  return !!entry.rating && entry.last! + entry.interval! <= day;
}

export function dailyPlan(
  cards: Card[],
  get: (card: Card) => Recall | undefined,
  day: number,
  goal: number,
) {
  const due: Card[] = [],
    unseen: Card[] = [],
    trouble: Card[] = [],
    saved: Card[] = [];
  const seen = new Set<string>();
  const topic = (c: Card) => c.exercise + ":" + c.key.split(":")[0];
  let today = 0;
  for (const card of cards) {
    const h = get(card);
    if (h?.saved) saved.push(card);
    if (h?.daily === day) {
      today++;
      seen.add(topic(card));
    }
    if (!h?.rating) unseen.push(card);
    else {
      if (h.rating !== "good") trouble.push(card);
      if (isDue(h, day)) due.push(card);
    }
  }
  const priority = (card: Card) => {
    const h = get(card)!;
    return (
      (h.rating === "again" ? 1000 : h.rating === "hard" ? 500 : 0) +
      day -
      h.last! -
      h.interval! +
      Math.min(20, h.misses)
    );
  };
  for (const list of [due, trouble])
    list.sort((a, b) => priority(b) - priority(a));
  const queue: Card[] = [];
  // Mix concepts, keeping every overdue question ahead of unseen material.
  for (const group of [due, unseen]) {
    const extra: Card[] = [];
    for (const card of group) {
      if (seen.has(topic(card))) extra.push(card);
      else {
        seen.add(topic(card));
        queue.push(card);
      }
    }
    queue.push(...extra);
  }
  return {
    today,
    due: due.length,
    trouble,
    saved,
    queue: queue.slice(0, Math.max(0, goal - today)),
  };
}
