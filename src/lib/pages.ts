// Page helpers shared by the window splitter and the chat excerpt. Pure.

export type Page = { n: number; text: string };

const PAGE = /^\[Page (\d+)\]/;

/** Pages of a text that carries "[Page N]" markers, or null when it does not. */
export function pagesOf(text: string): Page[] | null {
  const parts = text.split(/(?=^\[Page \d+\])/m).filter((p) => p.trim());
  const pages = parts.map((p) => ({ n: Number(PAGE.exec(p)?.[1] ?? NaN), text: p }));
  return pages.length > 1 && pages.every((p) => Number.isFinite(p.n)) ? pages : null;
}

/** Number of pages marked in the text (1 when there are no markers). */
export function pageCount(text: string): number {
  return (text.match(/^\[Page \d+\]/gm) ?? []).length || 1;
}

/** Cut a very long block at paragraph or sentence ends, with a short overlap. */
export function chunk(text: string, max: number): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(text.length, i + max);
    if (end < text.length) {
      const cut = Math.max(text.lastIndexOf("\n", end), text.lastIndexOf(". ", end));
      if (cut > i + max * 0.6) end = cut + 1;
    }
    out.push(text.slice(i, end));
    if (end >= text.length) break;
    i = Math.max(end - 1500, i + 1);
  }
  return out;
}
