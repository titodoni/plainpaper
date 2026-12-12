// Long documents are read in windows of a few pages, each with the full checklist, instead of in one
// pass over 50 pages. Dense clauses (exclusions, sub-limits, penalties) usually sit deep in the booklet,
// where a single long prompt skims. Pure functions, no model calls.
import { chunk, pagesOf, type Page } from "./pages.ts";

export type Win = { text: string; from?: number; to?: number };

/** About 8 pages of dense text. Short enough for a careful read, long enough to keep a clause with its context. */
export const WINDOW_CHARS = 28_000;

/**
 * One window when the text is short. Otherwise windows of whole pages, each starting with the last page of
 * the one before, so a clause that runs over a page break is seen whole.
 */
export function splitWindows(text: string, max = WINDOW_CHARS): Win[] {
  if (text.length <= max * 1.15) return [{ text }];
  const pages = pagesOf(text);
  if (!pages) return chunk(text, max).map((t) => ({ text: t }));

  const wins: Win[] = [];
  let cur: Page[] = [];
  let size = 0;
  const flush = () => {
    if (cur.length) wins.push({ text: cur.map((p) => p.text).join("\n"), from: cur[0].n, to: cur[cur.length - 1].n });
  };
  for (const p of pages) {
    const parts = p.text.length > max ? chunk(p.text, max).map((t) => ({ n: p.n, text: t })) : [p];
    for (const part of parts) {
      if (cur.length && size + part.text.length > max) {
        const last = cur[cur.length - 1];
        flush();
        cur = last.text.length < max / 3 ? [last] : [];
        size = cur.reduce((s, x) => s + x.text.length, 0);
      }
      cur.push(part);
      size += part.text.length;
    }
  }
  flush();
  return wins;
}

/** Run `fn` over items, at most `limit` at a time. Failures are returned, not thrown. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T, i: number) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const out: PromiseSettledResult<R>[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      try {
        out[i] = { status: "fulfilled", value: await fn(items[i], i) };
      } catch (reason) {
        out[i] = { status: "rejected", reason };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}
