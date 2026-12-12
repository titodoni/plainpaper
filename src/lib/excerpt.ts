// For a long document, send chat only the pages that matter for the question. Pure.
import { chunk, pagesOf, type Page } from "./pages.ts";
import { normalizeText } from "./verify.ts";

const STOP = new Set(["what", "when", "where", "which", "who", "whom", "does", "will", "have", "this", "that", "with", "from", "there", "about", "into", "than", "then", "they", "them", "your", "much", "many", "long", "can", "the", "and", "for", "are", "how", "was", "were", "say", "document", "policy"]);

/**
 * For a long document, the pages that best match the question (always with page 1, for who and what the document is).
 * Short documents are returned whole. The answer's quote is still checked against the full text.
 */
export function relevantExcerpt(text: string, question: string, max = 36_000): string {
  if (text.length <= max) return text;
  const pages = pagesOf(text) ?? chunk(text, 6000).map((t, i) => ({ n: i + 1, text: t }));
  const words = [...new Set(normalizeText(question).split(" ").filter((w) => w.length > 2 && !STOP.has(w)))];
  const score = (p: Page) => {
    const hay = normalizeText(p.text);
    return words.reduce((s, w) => s + Math.min(5, hay.split(w).length - 1), 0);
  };
  const ranked = pages.map((p, i) => ({ p, i, s: score(p) })).sort((a, b) => b.s - a.s || a.i - b.i);
  const chosen = new Set<number>([0]);
  let size = pages[0].text.length;
  for (const r of ranked) {
    if (r.s === 0 || chosen.has(r.i)) continue;
    if (size + r.p.text.length > max) continue;
    chosen.add(r.i);
    size += r.p.text.length;
  }
  return [...chosen].sort((a, b) => a - b).map((i) => pages[i].text).join("\n");
}
