// The main analysis: summary, key cards, deadlines, actions.
import { KIND_LABEL, rubricFor, type DocKind } from "../rubrics/index.ts";
import type { LangCode } from "./languages.ts";
import { langTail, style } from "./style.ts";

const CARD_RULES = `
KEY CARDS: choose 1 to 4 cards that the reader needs to see in the first 10 seconds, most important first (what would hurt them most if they missed it).
Kinds: action (something they must do), deadline (a date or time limit), money (an amount to pay or receive), outcome (what was decided or granted), limit (a cap, waiting period, lock-in or notice period), risk (a penalty or something they could lose), benefit (what they get or are covered for), contact (who or where to go).
Hints by document type (use them if the document matches, otherwise choose freely):
- Rent or lease: money (amount to pay now), deadline (due date), limit (lock-in or notice period), risk (deposit forfeited).
- Court order or judgment: outcome (what the court decided), action (who must do what), deadline (time to comply or appeal), money (costs or damages).
- Insurance: deadline (time to tell the insurer), money (your share or co-payment), limit (waiting period), risk (an exclusion).
- Bank or loan letter: money (EMI or dues), deadline (due date), risk (penalty or default), limit (interest rate change).
- Government or tax notice: action, deadline (last date), money (tax or fine), risk (what happens if ignored).
- Hospital discharge or prescription: action (medicine and dose), deadline (follow-up date), risk (warning signs), contact.
- Bill or utility notice: money (amount due), deadline (due date), risk (late charge or disconnection).
- School circular: money (fee), deadline (due date), risk (late fine or consequence).
- Job offer or employment letter: money (salary), limit (notice or probation period), deadline (reply by), risk (bond or penalty).
Rules: a card appears ONLY if the document clearly states it and you can quote the line. Never make a card for something the document does not say. Do not repeat the same fact in two cards. If the document has nothing the reader must do, decide or pay, return fewer cards, or an empty list.
`;

/** What the engine already knows about the document, from a text search. The model is told to trust the page over the hint. */
export function kindBrief(kind: DocKind): string {
  const r = rubricFor(kind);
  return `
DOCUMENT KIND: this looks like a ${KIND_LABEL[kind]}. If the pages clearly show a different kind of document, follow the pages, not this hint.
For this kind of document, ordinary readers are hurt most by: ${r.topics
    .filter((t) => t.level === "high")
    .map((t) => t.title.toLowerCase())
    .join("; ")}. ${r.summaryFocus}
`;
}

export function promptCallA(lang: LangCode, docText: string, kind: DocKind = "other"): string {
  return `${style(lang)}${kindBrief(kind)}
Return JSON with exactly these fields:
{
  "document_type": "short name, e.g. Rent agreement",
  "plain_summary": "ONE paragraph of plain prose, 3 to 5 short sentences, max 80 words. No bullet points, no line breaks, no headings. Say what the document is, who it is between or from, what the reader must do or what was decided, the main amount and date if there are any, and the biggest limit or risk if there is one (the facts named under DOCUMENT KIND above, when the document has them)",
  "key_cards": [
    {
      "kind": "action" | "deadline" | "money" | "outcome" | "limit" | "risk" | "benefit" | "contact",
      "label": "2 to 4 words, e.g. Pay now, Last date, Monthly rent, Decision, Tell the insurer within",
      "value": "the key fact itself, max 12 words, for example Rs 74,000 or 28/12/2026 or Appeal allowed. Keep digits, dates and Rs exactly as in the document",
      "note": "optional, max 12 words, extra help for the reader (for example 'before you get the keys'); empty if not needed",
      "quote": "exact line from the document that states this"
    }
  ],
  "deadlines": [{"what": "max 12 words", "date": "as written", "consequence": "what happens if missed, max 20 words, or empty", "quote": "exact line"}],
  "actions": [{"step": "max 12 words, starts with a verb", "by_when": "as written or empty", "quote": "exact line"}]
}
${CARD_RULES}
Limits: at most 6 deadlines and 8 actions. Put the most important first.

${langTail(lang)}DOCUMENT:
${docText}`;
}

