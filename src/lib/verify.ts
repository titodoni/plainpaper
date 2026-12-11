// Deterministic checks that run on model output. The model is never trusted
// to say that a quote is real: the server compares it with the source text.

export function normalizeText(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/-\s*\n\s*/g, "") // join words hyphenated across lines
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** True when the quote appears in the source (exact after normalising, or at least `threshold` of its words in order). */
export function quoteInSource(quote: string, source: string, threshold = 0.9): boolean {
  const q = normalizeText(quote);
  if (q.length < 8) return false;
  const s = normalizeText(source);
  if (s.includes(q)) return true;

  // Fuzzy: share of the quote's word triples that exist in the source.
  const words = q.split(" ");
  if (words.length < 4) return false;
  const sourceSet = new Set<string>();
  const sw = s.split(" ");
  for (let i = 0; i + 2 < sw.length; i++) sourceSet.add(sw.slice(i, i + 3).join(" "));
  let hit = 0;
  let total = 0;
  for (let i = 0; i + 2 < words.length; i++) {
    total++;
    if (sourceSet.has(words.slice(i, i + 3).join(" "))) hit++;
  }
  return total > 0 && hit / total >= threshold;
}

/** Digits of every number in a string, e.g. "Rs 18,500" -> ["18500"]. */
export function numbersIn(s: string): string[] {
  return (s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, ""));
}

/** Every number in `value` must also appear in `quote`. Words-only values pass. */
export function valueMatchesQuote(value: string, quote: string): boolean {
  const q = new Set(numbersIn(quote));
  return numbersIn(value).every((n) => q.has(n));
}

export type Checked<T> = T & { checked: boolean };

export function checkItem<T extends { quote?: string; value?: string }>(
  item: T,
  source: string,
): Checked<T> {
  const quote = item.quote ?? "";
  const ok = quote !== "" && quoteInSource(quote, source) && (item.value === undefined || valueMatchesQuote(item.value, quote));
  return { ...item, checked: ok };
}
