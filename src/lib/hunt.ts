// The risk hunt: read the document (a few pages at a time when it is long) against the checklist for its
// kind, and return the clauses that could hurt the reader plus what the document does not say.
import { generateJson } from "./gemini.ts";
import { missingItems, missingPromptNote } from "./gaps.ts";
import { mergeWatchOuts } from "./merge.ts";
import { pageCount } from "./pages.ts";
import type { LangCode } from "./prompts/languages.ts";
import { promptHunt } from "./prompts/risk-hunt.ts";
import { topicOrder, type DocKind } from "./rubrics/index.ts";
import { checkItem, normalizeText, type Checked } from "./verify.ts";
import { mapLimit, splitWindows } from "./windows.ts";

type RawWatchOut = { topic?: string; level?: string; title?: string; why_it_matters?: string; quote?: string };
type RawGap = { item?: string; why_it_matters?: string; question?: string; keywords?: string[] };
type Raw = { watch_outs?: RawWatchOut[]; gaps?: RawGap[] };

export type HuntResult = {
  kind: DocKind;
  watch_outs: Checked<RawWatchOut>[];
  gaps: RawGap[];
  /** True when some windows failed, so not every page was checked. */
  incomplete: boolean;
};

/** Windows read at the same time. Kept low for the free-tier rate limits. */
const PARALLEL = 3;
const MAX_WATCH_OUTS = 16;

export async function huntRisks(text: string, lang: LangCode): Promise<HuntResult> {
  // The kind of document, and what such a document normally states but this one does not (text search).
  const { kind, missing } = missingItems(text);
  const wins = splitWindows(text);
  const single = wins.length === 1;
  const total = pageCount(text);

  const settled = await mapLimit(wins, PARALLEL, (w) =>
    generateJson<Raw>([
      {
        text:
          promptHunt(lang, w.text, kind, { from: w.from, to: w.to, total, windows: wins.length }) +
          (single ? missingPromptNote(missing) : ""),
      },
    ]),
  );
  const done = settled.filter((r): r is PromiseFulfilledResult<Raw> => r.status === "fulfilled").map((r) => r.value);
  if (done.length === 0) throw (settled[0] as PromiseRejectedResult).reason;

  // A warning is marked checked only if its quote is really in the whole document, not just in its window.
  const lists = done.map((b) =>
    (b.watch_outs ?? []).map((w) => checkItem({ ...w, level: w.level === "high" ? "high" : "check" }, text)),
  );
  const watch_outs = mergeWatchOuts(lists, topicOrder(kind), MAX_WATCH_OUTS);

  // A "not stated" gap from the model is dropped if any of its keywords actually appears in the document.
  const haystack = normalizeText(text);
  const gaps = done
    .flatMap((b) => b.gaps ?? [])
    .filter((g) => {
      const keys = (g.keywords ?? []).map(normalizeText).filter((k) => k.length > 3);
      const hits = keys.filter((k) => haystack.includes(k));
      // Drop the gap if a specific phrase (two or more words) is found, or if two keywords are found.
      return !(hits.some((k) => k.includes(" ")) || hits.length >= 2);
    });

  // Items confirmed missing by text search always appear, even if the model forgot them.
  for (const m of missing) {
    const covered = gaps.some((g) => m.alias.test(`${g.item ?? ""} ${g.question ?? ""}`));
    if (!covered) gaps.push({ item: m.item, why_it_matters: m.why_it_matters, question: m.question });
  }
  return { kind, watch_outs, gaps, incomplete: done.length < wins.length };
}
