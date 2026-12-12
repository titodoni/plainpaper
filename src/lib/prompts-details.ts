import { LANGUAGES, type LangCode } from "./prompts";
import { KIND_LABEL, type DocKind } from "./rubrics/index.ts";

// Same rules as STYLE in prompts.ts (kept in step by hand; that one is not exported).
const STYLE = `
You explain official documents to ordinary people who are not lawyers.
Rules you must follow:
- Use ONLY what the document says. Never invent amounts, dates, names or deadlines.
- If the document does not say something, leave that field empty. Do not guess.
- Write plain words a 12 year old understands. Short sentences. No legal terms unless you add a few words of meaning.
- Every "quote" must be copied word for word from the document, in its original language, exactly as printed. Keep each quote under 40 words.
- Write all explanations in {LANG}. Quotes stay in the original language.
- Keep amounts as in the document (Rs or INR). Keep dates as written in the document.
`;

export function promptCallC(lang: LangCode, docText: string, kind: DocKind = "other", part?: { from?: number; to?: number; total: number; windows: number }): string {
  const where =
    part && part.windows > 1
      ? `\nYou are given pages ${part.from ?? "?"} to ${part.to ?? "?"} of a ${part.total}-page document. Other pages are read separately, so list only what is on these pages.`
      : "";
  return `${STYLE.replace("{LANG}", LANGUAGES[lang])}
Your job now: list the full details of this ${KIND_LABEL[kind]} so the reader can look anything up.${where}

Return JSON with exactly these fields:
{
  "key_facts": [{"label": "max 5 words, e.g. Who the landlord is", "value": "the fact as written, max 15 words", "quote": "exact line"}],
  "amounts": [{"label": "max 8 words, what the money is for", "value": "the amount exactly as written, with its period, e.g. Rs 18,500 per month", "consequence": "what happens if it is not paid or is paid late, max 25 words, or empty if the document says nothing", "quote": "exact line that contains this amount"}],
  "obligations": [{"who": "you" or "other side", "what": "one duty, starts with a verb, max 20 words", "by_when": "date or time limit as written, or empty", "quote": "exact line"}],
  "says_vs_means": [{"quote": "exact clause an ordinary person could misread", "plain_meaning": "what it really means for the reader, max 25 words"}]
}
Rules:
- key_facts: names of the parties, the property or policy, start and end dates, duration, document number. At most 8.
- amounts: every sum of money, percentage, limit and period the document states (rent, deposit, fees, premium, sum insured, sub-limits and caps, co-payment percentages, waiting periods, penalties, interest rates, notice periods). The number in "value" must appear in "quote". Never calculate or round. At most 14, most important first.
- obligations: "you" means the reader (the person the document is addressed to, such as the tenant, borrower or policyholder). "other side" means the landlord, lender, insurer or company. Only things a side MUST do. A right ("may terminate", "may enter") is not a duty. Include duties of the other side only if the document states them. At most 10, most important first.
- says_vs_means: at most 10 clauses people most often misread (hard words, exceptions, one-sided terms). Skip clauses that are already plain.
- If a list has nothing, return an empty list.

DOCUMENT:
${docText}`;
}
