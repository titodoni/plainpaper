import { KIND_LABEL, checklistText, rubricFor, type DocKind } from "./rubrics/index.ts";

export const LANGUAGES = { en: "English", hi: "Hindi", gu: "Gujarati", id: "Indonesian" } as const;
export type LangCode = keyof typeof LANGUAGES;

const STYLE = `
You explain official documents to ordinary people who are not lawyers.
Rules you must follow:
- Use ONLY what the document says. Never invent amounts, dates, names or deadlines.
- If the document does not say something, leave that field empty. Do not guess.
- Write plain words a 12 year old understands. Short sentences. No legal terms unless you add a few words of meaning.
- Every "quote" must be copied word for word from the document, in its original language, exactly as printed. Keep each quote under 40 words.
- Write all explanations in {LANG}. Quotes stay in the original language.
- Keep amounts as in the document (Rs or INR). Keep dates as written in the document.
- Use only an amount that is written in the document. Never add, subtract or multiply amounts to make a new total.
`;


// Extra rules for Hindi and Gujarati. English gets nothing, so English output is unchanged.
const LANG_GUIDE: Record<LangCode, string> = {
  en: "",
  hi: `
LANGUAGE RULES for Hindi (these override anything above about wording):
- FINAL CHECK before you answer: look at every value of "by_when", "date", "consequence", "title", "item", "step", "what", "how_much" and "why_it_matters". If any of them contains an English sentence or phrase, translate it into Hindi now. Only "quote", "question" and "keywords" may be English. Digits, Rs and names stay as they are.
- Write in simple, spoken Hindi in Devanagari, like a bank SMS or a WhatsApp message from a helpful friend. Use everyday words: किराया, मकान मालिक, किराएदार, जमा, पैसे, वापस, नोटिस, बीमा, इलाज. Do NOT use stiff Sanskrit words (not "प्रतिभूति राशि", say "सिक्योरिटी डिपॉज़िट" or "जमानत के पैसे"; not "अनुबंध", say "एग्रीमेंट" or "समझौता").
- Common English words people really say (एग्रीमेंट, डिपॉज़िट, नोटिस, क्लेम, पॉलिसी, कैशलेस) may be written in Devanagari. Do not leave any English word in Latin letters, except: Rs, names of people, companies and places, and quotes.
- Short sentences, one idea each. Address the reader as "आप".
- Numbers: always digits 0-9, never Hindi words or Devanagari digits. Write amounts as "Rs 18,500" exactly as the document does, with the same commas. Dates exactly as in the document (for example 28/12/2026), and periods as digits ("48 घंटे", "15 दिन", "90 दिन").
- Never change a number, and never turn "can" into "cannot" or the reverse. Double-check every "नहीं", "सकता", "होगा", "पड़ेगा" against the document. "must" is "होगा/करना होगा". "may not" is "नहीं कर सकते".
- The summary must name what the document is, the main amount and the main deadline, when the document has them.
- Units after a digit are translated too: "15 days" is "15 दिन", "48 hours" is "48 घंटे", "7 days prior notice" is "7 दिन पहले का नोटिस", "3 months" is "3 महीने". Never leave "days", "hours" or "months" in English.
- Amounts: use only an amount that is written in the document. Never add or subtract amounts to make a new total ("how_much" is the amount as the document gives it).
- Examples of time limits: "5th day of every month" becomes "हर महीने की 5 तारीख"; "at least 90 days before the expiry date" becomes "खत्म होने की तारीख से कम से कम 90 दिन पहले"; "On or before 28/12/2026" becomes "28/12/2026 तक या उससे पहले". Never copy such English phrases as they are.
- Do not turn a period into calendar dates. If the document says "first 6 months", write "पहले 6 महीने" and do not work out dates yourself.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for.
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other. Never fill a gap with what is usual or fair.
- Names of people, companies, products and places stay exactly as in the document, in Latin letters (for example "Max Bupa", "Rajesh Mehta"). Never transliterate or translate them.
- Every text field that is read by the reader must be in Hindi, including "by_when", "date", "title", "item" and "why_it_matters". Translate the time limit words (for example "within 15 days of taking possession" becomes "घर मिलने के 15 दिन के अंदर") but keep every digit and date exactly. This includes "by_when" even though the field list says "in the document's own words": write it in Hindi, never copy the English phrase. Only "quote" stays in English, and gap "question" and "keywords" stay in English.`,
  gu: `
LANGUAGE RULES for Gujarati (these override anything above about wording):
- FINAL CHECK before you answer: look at every value of "by_when", "date", "consequence", "title", "item", "step", "what", "how_much" and "why_it_matters". If any of them contains an English sentence or phrase, translate it into Gujarati now. Only "quote", "question" and "keywords" may be English. Digits, Rs and names stay as they are.
- Write in simple, spoken Gujarati in Gujarati script, like a bank message or a WhatsApp message from a helpful friend. Use everyday words: ભાડું, મકાનમાલિક, ભાડુઆત, જમા, પૈસા, પાછા, નોટિસ, વીમો, સારવાર. Do NOT use stiff Sanskrit words. Say "સિક્યોરિટી ડિપોઝિટ" or "જામીનના પૈસા", "એગ્રીમેન્ટ" or "કરાર".
- Common English words people really say (એગ્રીમેન્ટ, ડિપોઝિટ, નોટિસ, ક્લેમ, પોલિસી, કેશલેસ) may be written in Gujarati script. Do not leave any English word in Latin letters, except: Rs, names of people, companies and places, and quotes.
- Short sentences, one idea each. Address the reader as "તમે".
- Numbers: always digits 0-9, never Gujarati words or Gujarati digits. Write amounts as "Rs 18,500" exactly as the document does, with the same commas. Dates exactly as in the document (for example 28/12/2026), and periods as digits ("48 કલાક", "15 દિવસ", "90 દિવસ").
- Never change a number, and never turn "can" into "cannot" or the reverse. Double-check every "નહીં", "શકે", "પડશે" against the document.
- The summary must name what the document is, the main amount and the main deadline, when the document has them.
- Units after a digit are translated too: "15 days" is "15 દિવસ", "48 hours" is "48 કલાક", "7 days prior notice" is "7 દિવસ પહેલાંની નોટિસ", "3 months" is "3 મહિના". Never leave "days", "hours" or "months" in English, not even in "by_when" or "date".
- Amounts: use only an amount that is written in the document. Never add or subtract amounts to make a new total ("how_much" is the amount as the document gives it).
- Examples of time limits: "5th day of every month" becomes "દર મહિનાની 5 તારીખ"; "at least 90 days before the expiry date" becomes "પૂરું થવાની તારીખથી ઓછામાં ઓછા 90 દિવસ પહેલાં"; "On or before 28/12/2026" becomes "28/12/2026 સુધી અથવા તે પહેલાં". Never copy such English phrases as they are.
- Do not turn a period into calendar dates. If the document says "first 6 months", write "પહેલા 6 મહિના" and do not work out dates yourself.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for.
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other. Never fill a gap with what is usual or fair.
- Names of people, companies, products and places stay exactly as in the document, in Latin letters (for example "Max Bupa", "Rajesh Mehta"). Never transliterate or translate them.
- Every text field that is read by the reader must be in Gujarati, including "by_when", "date", "title", "item" and "why_it_matters". Translate the time limit words (for example "within 15 days of taking possession" becomes "કબજો મળ્યાના 15 દિવસમાં") but keep every digit and date exactly. Only "quote" stays in English, and gap "question" and "keywords" stay in English.`,
  id: `
LANGUAGE RULES for Indonesian (these override anything above about wording):
- Write in simple, everyday Indonesian (bahasa Indonesia sehari-hari), like a helpful friend explaining a letter on WhatsApp. Use "Anda" for the reader. Short sentences, one idea each.
- Use common words people really say: sewa, uang sewa, uang jaminan, denda, tenggat, batas waktu, pemberitahuan, kontrak, perjanjian, asuransi, klaim, polis. Avoid stiff legal Indonesian (not "dimaksud", "tersebut di atas", "bilamana"). If a legal term is needed, add a few words of meaning.
- Numbers: always digits 0-9. Keep amounts and dates exactly as the document prints them, with the same commas or dots (for example "Rs 18,500" stays "Rs 18,500", not "Rs 18.500"; "28/12/2026" stays "28/12/2026"). Never change a number, and never turn "can" into "cannot" or the reverse. Double-check "tidak", "boleh", "wajib", "harus".
- Time limits are translated, digits stay: "15 days" is "15 hari", "48 hours" is "48 jam", "3 months" is "3 bulan", "the 5th day of every month" is "setiap tanggal 5".
- Names of people, companies and places stay exactly as in the document. Never leave English sentences in the explanation, except "Rs" and names. Only "quote", gap "question" and "keywords" stay in the document's language.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for. Every text field that the reader sees must be in Indonesian, including "by_when", "date", "title", "item", "label", "value", "note" and "why_it_matters".
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other.`,
};

function style(lang: LangCode): string {
  return STYLE.replace("{LANG}", LANGUAGES[lang]);
}

// Placed after the field list, right before the document, so it wins over "in the document's own words".
function langTail(lang: LangCode): string {
  return LANG_GUIDE[lang] ? `${LANG_GUIDE[lang]}\n` : "";
}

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
function kindBrief(kind: DocKind): string {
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

export type HuntPart = { from?: number; to?: number; total: number; windows: number };

/**
 * The risk hunt. The model goes through the checklist for this kind of document, topic by topic, and reports
 * every clause on the pages it is given. Long documents are given a few pages at a time (see windows.ts).
 */
export function promptHunt(lang: LangCode, docText: string, kind: DocKind, part?: HuntPart): string {
  const where =
    part && part.windows > 1
      ? `\nYou are given pages ${part.from ?? "?"} to ${part.to ?? "?"} of a ${part.total}-page document. Other pages are read by someone else, so report only what is on these pages. Do not report "not stated" gaps from a few pages.\n`
      : "";
  const gapsRule =
    part && part.windows > 1
      ? ""
      : `
Rules for gaps: only things a document of this kind should say and this one truly does not. At most 6, most important first.`;
  return `${style(lang)}
You are a careful advocate reading a ${KIND_LABEL[kind]} on behalf of an ordinary person who is not a lawyer. Your job: find every clause that could cost the reader money, rights, cover or time, and say what it means in plain words.${where}
CHECKLIST for this kind of document. Go through it topic by topic. For each topic that these pages say something about, report the clause. Do not skip a topic because it is common or looks normal: if a clause limits what the reader gets, or sets something they must do or pay, report it.
${checklistText(kind)}

Return JSON with exactly these fields:
{
  "topics_present": ["ids of the checklist topics that these pages state something about"],
  "watch_outs": [
    {
      "topic": "the checklist id, or \"other\"",
      "level": "high" or "check",
      "title": "max 10 words that name the term and its key number, e.g. 'Room rent capped at Rs 10,000 a day'",
      "why_it_matters": "max 30 words: what could happen to the reader, with the number or period from the clause",
      "quote": "exact line from the document, under 40 words, the line that holds the number or the condition"
    }
  ]${
    part && part.windows > 1
      ? ""
      : `,
  "gaps": [
    {
      "item": "max 8 words, e.g. When the deposit is returned",
      "why_it_matters": "one sentence, max 25 words",
      "question": "a polite question the reader can ask the sender, in English, max 20 words",
      "keywords": ["3 to 5 specific phrases (two or three words each) that WOULD appear in the document if it said this, in English, e.g. 'late fee', 'interest on delay', 'refund within'"]
    }
  ]`
  }
}
Rules for watch_outs: "high" = could cost money, cover or rights, or sets a hard deadline. "check" = worth a second look. One watch-out per clause: never merge two different clauses, and never write a vague line like "there are exclusions". For a list of exclusions, report each exclusion that an ordinary reader would expect to be covered. Skip only terms that are purely administrative or plainly in the reader's favour. At most 14 items, most serious first. If there are none, return an empty list.${gapsRule}

${langTail(lang)}DOCUMENT:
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
  id: "Dokumen tidak menyebutkannya.",
};

export function promptChat(
  lang: LangCode,
  docText: string,
  history: { q: string; a: string }[],
  question: string,
): string {
  const past = history.map((h) => `Reader: ${h.q}\nYou: ${h.a}`).join("\n");
  return `${style(lang)}
You answer the reader's question using ONLY the document below. You are not a lawyer and you never use outside knowledge, laws or common practice.
- If the document clearly answers the question, set "found" to true, answer in 1 to 3 short sentences, and give the exact line in "quote".
- If the document does not answer it, or only partly, set "found" to false and leave "answer" and "quote" empty. Do not guess. Do not say what is usual.
- Never invent amounts or dates.
Return JSON: {"found": true or false, "answer": "...", "quote": "exact line from the document"}

${past ? `Earlier in this chat:\n${past}\n` : ""}
QUESTION: ${question}

${langTail(lang)}DOCUMENT:
${docText}`;
}
