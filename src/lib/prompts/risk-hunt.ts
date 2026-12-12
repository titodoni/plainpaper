// The risk hunt: go through a checklist for this kind of document and report every clause that could hurt the reader.
import { KIND_LABEL, checklistText, type DocKind } from "../rubrics/index.ts";
import type { LangCode } from "./languages.ts";
import { langTail, style } from "./style.ts";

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
