// Anonymous counters: how many documents were read, in which language, of what kind, and how many
// warnings were found. Only numbers are stored. No document text, no names, no IP addresses.
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { detectKind } from "./gaps.ts";

export type Stats = {
  since: string;
  documents: number;
  languages: Record<string, number>;
  kinds: Record<string, number>;
  warnings: number; // red (high risk) warnings shown
  gaps: number; // "the document doesn't say" items shown
  questions: number; // chat questions asked
  refused: number; // chat questions the document could not answer
  deadlines: number;
  /** How many documents had 0, 1, 2 ... 8+ high-risk warnings. */
  riskBuckets: number[];
};

const FILE = process.env.STATS_FILE ?? path.join(process.env.HOME ?? os.homedir(), ".plainpaper", "stats.json");

const empty = (): Stats => ({
  since: new Date().toISOString().slice(0, 10),
  documents: 0,
  languages: {},
  kinds: {},
  warnings: 0,
  gaps: 0,
  questions: 0,
  refused: 0,
  deadlines: 0,
  riskBuckets: Array(9).fill(0),
});

let cache: Stats | null = null;
let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Stats> {
  if (cache) return cache;
  try {
    const raw = JSON.parse(await fs.readFile(/* turbopackIgnore: true */ FILE, "utf8"));
    cache = { ...empty(), ...raw };
  } catch {
    cache = empty();
  }
  return cache!;
}

async function save(s: Stats) {
  await fs.mkdir(/* turbopackIgnore: true */ path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(/* turbopackIgnore: true */ tmp, JSON.stringify(s));
  await fs.rename(/* turbopackIgnore: true */ tmp, /* turbopackIgnore: true */ FILE);
}

/** Changes are applied one after another so two requests never overwrite each other. */
export function record(change: (s: Stats) => void): Promise<void> {
  queue = queue
    .then(async () => {
      const s = await load();
      change(s);
      await save(s);
    })
    .catch(() => undefined); // statistics must never break the app
  return queue as Promise<void>;
}

export async function readStats(): Promise<Stats> {
  await queue;
  return structuredClone(await load());
}

export const bump = (m: Record<string, number>, k: string) => {
  m[k] = (m[k] ?? 0) + 1;
};

/** Share of documents (0-100) that had fewer high-risk warnings than this one. */
export function riskPercentile(buckets: number[], high: number): number | null {
  const total = buckets.reduce((a, b) => a + b, 0);
  if (total < 10) return null;
  const i = Math.min(high, buckets.length - 1);
  const fewer = buckets.slice(0, i).reduce((a, b) => a + b, 0);
  return Math.round((fewer / total) * 100);
}

/** A short label for what kind of document it was: rent, school, insurance, legal or other. */
export function kindOf(text: string): string {
  if (((text.match(/\b(court|judgment|appeal|petitioner|respondent|tribunal|hon'?ble)\b/gi) ?? []).length) >= 3) return "legal";
  return detectKind(text);
}
