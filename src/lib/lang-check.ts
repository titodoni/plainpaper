// Helpers for checking that a translated answer kept every number of the English one.
// Used by scripts/lang-check.mjs (plain .mjs cannot import .ts on older Node, so the
// script has a tiny copy of numbersIn; keep the two in sync).

const DIGIT_BLOCKS = [0x0966, 0x0ae6]; // Devanagari, Gujarati zero

/** Turn Devanagari and Gujarati digits into 0-9. */
export function toAsciiDigits(s: string): string {
  return [...s]
    .map((ch) => {
      const c = ch.codePointAt(0)!;
      for (const zero of DIGIT_BLOCKS) if (c >= zero && c <= zero + 9) return String(c - zero);
      return ch;
    })
    .join("");
}

/** Numbers in a text as plain digit strings: "Rs 18,500" -> ["18500"]. */
export function numbersIn(s: string): string[] {
  const t = toAsciiDigits(s).replace(/(\d),(?=\d)/g, "$1");
  return t.match(/\d+(?:\.\d+)?/g) ?? [];
}

/** Numbers from `source` that do not appear among the numbers of `target`. */
export function missingNumbers(source: string, target: string): string[] {
  const have = new Set(numbersIn(target));
  return [...new Set(numbersIn(source))].filter((n) => !have.has(n));
}
