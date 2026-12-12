// Read the full details of a document, a few pages at a time when it is long, and merge them.
import { markChecked, mergeRawDetails, type DetailsData, type RawDetails } from "./details.ts";
import { generateJson } from "./gemini.ts";
import { pageCount } from "./pages.ts";
import type { LangCode } from "./prompts/languages.ts";
import { promptCallC } from "./prompts/details.ts";
import { detectKind } from "./rubrics/index.ts";
import { mapLimit, splitWindows } from "./windows.ts";

const PARALLEL = 3;

export async function readDetails(text: string, lang: LangCode): Promise<DetailsData> {
  const kind = detectKind(text);
  const wins = splitWindows(text);
  const total = pageCount(text);
  const settled = await mapLimit(wins, PARALLEL, (w) =>
    generateJson<RawDetails>([{ text: promptCallC(lang, w.text, kind, { from: w.from, to: w.to, total, windows: wins.length }) }]),
  );
  const done = settled.filter((r): r is PromiseFulfilledResult<RawDetails> => r.status === "fulfilled").map((r) => r.value);
  if (done.length === 0) throw (settled[0] as PromiseRejectedResult).reason;
  // Quotes are checked against the whole document, not the window they came from.
  return markChecked(done.length === 1 ? done[0] : mergeRawDetails(done), text);
}
