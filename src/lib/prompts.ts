export const LANGUAGES = { en: "English", hi: "Hindi", gu: "Gujarati" } as const;
export type LangCode = keyof typeof LANGUAGES;

const STYLE = `
You explain official documents to ordinary people in India who are not lawyers.
Rules you must follow:
- Use ONLY what the document says. Never invent amounts, dates, names or deadlines.
- If the document does not say something, leave that field empty. Do not guess.
- Write plain words a 12 year old understands. Short sentences. No legal terms unless you add a few words of meaning.
- Every "quote" must be copied word for word from the document, in its original language (English). Keep each quote under 40 words.
- Write all explanations in {LANG}. Quotes stay in the original language.
- Keep amounts as in the document (Rs or INR). Keep dates as written in the document.
`;

export function promptCallA(lang: LangCode, docText: string): string {
  return `${STYLE.replace("{LANG}", LANGUAGES[lang])}
Return JSON with exactly these fields:
{
  "document_type": "short name, e.g. Rent agreement",
  "plain_summary": "3 to 5 short sentences, max 60 words in total",
  "action_card": {
    "what": "the one most important thing the reader must do, max 20 words",
    "by_when": "the deadline in the document's own words, or empty",
    "how_much": "the main amount to pay, or empty",
    "quote": "exact line from the document that supports this"
  },
  "deadlines": [{"what": "max 12 words", "date": "as written", "consequence": "what happens if missed, max 20 words, or empty", "quote": "exact line"}],
  "actions": [{"step": "max 12 words, starts with a verb", "by_when": "as written or empty", "quote": "exact line"}]
}
Limits: at most 6 deadlines and 8 actions. Put the most important first.

DOCUMENT:
${docText}`;
}
