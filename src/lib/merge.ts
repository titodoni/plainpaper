// Merge the watch-outs found in several windows. Pure.
import { normalizeText } from "./verify.ts";

type Hit = { topic?: string; level?: string; title?: string; quote?: string; checked?: boolean };

const key = (s: string | undefined, n: number) => normalizeText(s ?? "").slice(0, n);

/**
 * Merge watch-outs from several windows: drop repeats (same clause seen in an overlap page, or reported under
 * the same title). When there are more than `cap`, take them in rounds, the best item of every topic first, so a
 * topic late in the checklist (renewal, cancellation, disputes) is not crowded out by three items from an early one.
 * The result is shown high first, then in checklist order.
 */
export function mergeWatchOuts<T extends Hit>(lists: T[][], order: Map<string, number>, cap = 16, perTopic = 4): T[] {
  const kept: T[] = [];
  for (const list of lists) {
    for (const w of list) {
      const q = key(w.quote, 60);
      const t = key(w.title, 40);
      const dup = kept.some((k) => (q.length >= 20 && key(k.quote, 60) === q) || (t.length >= 10 && key(k.title, 40) === t));
      if (!dup) kept.push(w);
    }
  }

  const topicOf = (w: T) => w.topic || `t:${key(w.title, 20)}`;
  const pos = (w: T) => order.get(w.topic ?? "") ?? 500;
  const level = (w: T) => (w.level === "high" ? 0 : 1);
  // Inside a topic: high before check, a verified quote before an unverified one, then the order found.
  const byTopic = new Map<string, T[]>();
  for (const w of kept) byTopic.set(topicOf(w), [...(byTopic.get(topicOf(w)) ?? []), w]);
  for (const [id, items] of byTopic) {
    byTopic.set(id, items.map((w, i) => ({ w, i })).sort((a, b) => level(a.w) - level(b.w) || Number(b.w.checked === true) - Number(a.w.checked === true) || a.i - b.i).map((x) => x.w));
  }
  const topics = [...byTopic.keys()].sort((a, b) => level(byTopic.get(a)![0]) - level(byTopic.get(b)![0]) || pos(byTopic.get(a)![0]) - pos(byTopic.get(b)![0]));

  const chosen: T[] = [];
  for (let round = 0; round < perTopic && chosen.length < cap; round++) {
    for (const id of topics) {
      const w = byTopic.get(id)![round];
      if (w && chosen.length < cap) chosen.push(w);
    }
  }
  return chosen
    .map((w, i) => ({ w, i }))
    .sort((a, b) => level(a.w) - level(b.w) || pos(a.w) - pos(b.w) || a.i - b.i)
    .map((x) => x.w);
}
