// The rules every prompt starts with, and the language rules that go last.
import { LANGUAGES, type LangCode } from "./languages.ts";
import { LANG_GUIDE } from "./lang-guides/index.ts";

const STYLE = `
You explain official documents to ordinary people who are not lawyers.
Rules you must follow:
- Use ONLY what the document says. Never invent amounts, dates, names or deadlines.
- If the document does not say something, leave that field empty. Do not guess.
- Write plain words a 12 year old understands. Short sentences. No legal terms unless you add a few words of meaning.
- Every "quote" must be copied word for word from the document, in its original language, exactly as printed. Keep each quote under 40 words.
- Write all explanations in {LANG}. Quotes stay in the original language.
- Keep amounts exactly as the document writes them, with the same currency symbol or code (Rs, INR, Rp, IDR, $ ...). Never convert a currency or swap one symbol for another. Keep dates as written in the document.
- Use only an amount that is written in the document. Never add, subtract or multiply amounts to make a new total.
`;



export function style(lang: LangCode): string {
  return STYLE.replace("{LANG}", LANGUAGES[lang]);
}

/** Placed after the field list, right before the document, so it wins over "in the document's own words". */
export function langTail(lang: LangCode): string {
  return LANG_GUIDE[lang] ? `${LANG_GUIDE[lang]}\n` : "";
}
