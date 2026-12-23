import { recentExercises } from "../../lab/sync.js";
import { SvelteMap } from "svelte/reactivity";
import type { Exercise, Curriculum } from "./catalog";
import type { Storage } from "./studio.svelte";
import {
  questions,
  isDue,
  schedule,
  localDay,
  type Card,
  type Rating,
  type Ratings,
  type Recall,
} from "./review";

export class Practice {
  private readonly decks = new Map<string, Card[]>();
  private readonly history = new SvelteMap<string, Ratings>();
  readonly routes = new Map<string, string>();
  goal = $state(3);
  resume = $state("");
  recent = $state.raw<string[]>([]);
  due(day: number) {
    let total = 0;
    for (const [id, ratings] of this.history) {
      const route = this.routes.get(id);
      if (!route || !Object.values(ratings).some((h) => isDue(h, day)))
        continue;
      for (const { key } of this.deck(route)) {
        const entry = ratings[key];
        if (entry && isDue(entry, day)) total++;
      }
    }
    return total;
  }

  constructor(
    readonly catalog: Curriculum,
    private storage: Storage,
  ) {
    for (const route of catalog.ordered)
      this.routes.set(catalog.pages[route].thread!, route);
    const receive = (record: {
      id: string;
      exercise: string;
      entries: { exercise: string; updated: number }[];
      goal: number;
      cards: Ratings;
    }) => {
      if (record.id === "resume")
        this.resume = this.routes.get(record.exercise) ?? "";
      else if (record.id === "recent") {
        this.recent = record.entries.flatMap(
          ({ exercise }) => this.routes.get(exercise) ?? [],
        );
      } else if (record.id === "goal") this.goal = record.goal;
      else this.history.set(record.id, record.cards);
    };
    for (const record of storage.study.values()) receive(record);
    storage.watchStudy(receive);
  }

  browse(exercise: string) {
    const entries = (this.storage.study.get("recent")?.entries ?? []).filter(
      (entry: { exercise: string }) => this.routes.has(entry.exercise),
    );
    this.storage.saveStudy({
      id: "recent",
      cards: {}, // Older Workshop clients treat other study records as quiz decks.
      entries: recentExercises([{ exercise, updated: Date.now() }, ...entries]),
    });
  }
  visit(exercise: string) {
    this.storage.saveStudy({ id: "resume", exercise, updated: Date.now() });
  }
  setGoal(goal: number) {
    this.storage.saveStudy({ id: "goal", goal, updated: Date.now() });
  }
  deck(route: string) {
    let cards = this.decks.get(route);
    if (!cards) {
      cards = questions(this.catalog.pages[route] as Exercise);
      this.decks.set(route, cards);
    }
    return cards;
  }
  pool(done: Set<string>) {
    const routes = [...this.routes]
      .filter(([id, route]) => this.history.has(id) || done.has(route))
      .map(([, route]) => route);
    return {
      starter: !routes.length,
      cards: (routes.length ? routes : [this.catalog.ordered[0]]).flatMap((r) =>
        this.deck(r),
      ),
    };
  }
  recall = (card: Card): Recall | undefined =>
    this.history.get(card.exercise)?.[card.key];
  private save(card: Card, entry: Recall) {
    const id = card.exercise;
    this.storage.saveStudy({
      id,
      cards: { ...this.history.get(id), [card.key]: entry },
    });
  }
  toggle(card: Card) {
    const h = this.recall(card);
    this.save(card, { misses: 0, ...h, updated: Date.now(), saved: !h?.saved });
  }
  rate(card: Card, rating: Rating, daily: boolean) {
    this.save(card, schedule(this.recall(card), rating, localDay(), daily));
  }
}
