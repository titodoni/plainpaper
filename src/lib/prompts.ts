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
    "by_when": "the time limit or date for this action, in the document's own words (for example '48 hours after admission'). Empty only if the document gives none",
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

const GAP_LISTS = `
What such documents normally state (use the list that matches the document):
- Rental or leave-and-licence agreement: rent and due date, late fee or penalty for late rent, security deposit amount, deposit refund timing, what deductions are allowed from the deposit, notice period for both sides, lock-in period, who pays repairs, who pays utilities, rent increase rules, landlord entry rules, who pays stamp duty.
- School fee notice: amount, due date, late fine, instalment option, refund or withdrawal rules, payment modes, what happens if unpaid.
- Health insurance policy: sum insured, waiting periods, room rent limit, co-payment, claim intimation time, documents needed for a claim, exclusions, renewal terms, how to complain.
- Other documents: use common sense about what a reader would need to know.`;

export function promptCallB(lang: LangCode, docText: string): string {
  return `${STYLE.replace("{LANG}", LANGUAGES[lang])}
Your job now: find terms that could hurt the reader, and things the document does NOT say.
${GAP_LISTS}

Return JSON with exactly these fields:
{
  "watch_outs": [
    {
      "level": "high" or "check",
      "title": "max 8 words",
      "why_it_matters": "one sentence for the reader, max 25 words, says what could happen to them",
      "quote": "exact line from the document"
    }
  ],
  "gaps": [
    {
      "item": "max 8 words, e.g. When the deposit is returned",
      "why_it_matters": "one sentence, max 25 words",
      "question": "a polite question the reader can ask the sender, in English, max 20 words",
      "keywords": ["3 to 5 specific phrases (two or three words each) that WOULD appear in the document if it said this, in English, e.g. 'late fee', 'interest on delay', 'refund within'"]
    }
  ]
}
Rules for watch_outs: include terms that are unusual, one-sided, automatic (auto-renewal), cost the reader money or rights (forfeited deposit, penalties, unlimited deductions, entry without notice, one-sided termination, reader pays everything). "high" = could cost money or rights. "check" = worth a second look. Do not list normal, fair terms. At most 7 items, most serious first. If there are none, return an empty list.
Rules for gaps: only things the document truly does not say. At most 6, most important first.

DOCUMENT:
${docText}`;
}

export function promptTranscribe(): string {
  return `You are reading photos of a printed or handwritten official document, in the order given (one photo per page).
Copy ALL the text exactly as printed, in reading order, in its original language. Do not summarise, translate, correct or add anything.
Mark unreadable words as [unclear]. Start each photo with a line like [Page 1].
Return JSON: {"is_document": true or false, "text": "the full text"}.
If the photos are not an official or business document (for example a face, a landscape, or a blank page), return {"is_document": false, "text": ""}.`;
}

export const NOT_SAID: Record<LangCode, string> = {
  en: "The document doesn't say.",
  hi: "दस्तावेज़ में यह नहीं बताया गया है।",
  gu: "દસ્તાવેજમાં આ જણાવ્યું નથી.",
};

export function promptChat(
  lang: LangCode,
  docText: string,
  history: { q: string; a: string }[],
  question: string,
): string {
  const past = history.map((h) => `Reader: ${h.q}\nYou: ${h.a}`).join("\n");
  return `${STYLE.replace("{LANG}", LANGUAGES[lang])}
You answer the reader's question using ONLY the document below. You are not a lawyer and you never use outside knowledge, laws or common practice.
- If the document clearly answers the question, set "found" to true, answer in 1 to 3 short sentences, and give the exact line in "quote".
- If the document does not answer it, or only partly, set "found" to false and leave "answer" and "quote" empty. Do not guess. Do not say what is usual.
- Never invent amounts or dates.
Return JSON: {"found": true or false, "answer": "...", "quote": "exact line from the document"}

${past ? `Earlier in this chat:\n${past}\n` : ""}
QUESTION: ${question}

DOCUMENT:
${docText}`;
}
