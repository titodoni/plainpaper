// Things a document of a given kind normally states. The check is plain text search,
// so "the document doesn't say" never depends on the model remembering to look.
// The topics themselves live in rubrics.ts, next to the checklist the model hunts with.

import { detectKind, rubricFor, type DocKind } from "./rubrics/index.ts";

export { detectKind };
export type { DocKind };

export type MissingItem = { id: string; item: string; why_it_matters: string; question: string; alias: RegExp };

/** Expected items that the document really does not state. */
export function missingItems(text: string): { kind: DocKind; missing: MissingItem[] } {
  const kind = detectKind(text);
  const missing = rubricFor(kind)
    .topics.filter((t) => t.gap && t.stated && !t.stated.test(text))
    .map((t) => ({ id: t.id, item: t.gap!.item, why_it_matters: t.gap!.why, question: t.gap!.question, alias: t.gap!.alias }));
  return { kind, missing };
}

/** Extra instruction for the risk prompt: items confirmed missing by text search. */
export function missingPromptNote(missing: MissingItem[]): string {
  if (missing.length === 0) return "";
  const lines = missing.map((m) => `- ${m.item} (ask: "${m.question}")`).join("\n");
  return `\n\nCONFIRMED BY SEARCH: the document does NOT say the following. Include every one of them in "gaps", written in the reader's language (the question stays in English):\n${lines}`;
}
