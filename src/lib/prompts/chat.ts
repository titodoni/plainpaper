// Answer one question from the document, and nothing else.
import type { LangCode } from "./languages.ts";
import { langTail, style } from "./style.ts";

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
