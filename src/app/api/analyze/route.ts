import { NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { failure } from "@/lib/api-error";
import { InputError, MAX_BYTES, textFromPdf } from "@/lib/extract";
import { LANGUAGES, type LangCode } from "@/lib/prompts/languages";
import { promptCallA } from "@/lib/prompts/call-a";
import { checkItem } from "@/lib/verify";
import { detectKind } from "@/lib/rubrics";
import { bump, kindOf, record } from "@/lib/stats";

export const maxDuration = 60;

type Item = { quote?: string; [k: string]: unknown };
type CallA = {
  document_type: string;
  plain_summary: string;
  key_cards: Item[];
  deadlines: Item[];
  actions: Item[];
};

/** A headline card whose quote cannot be found in the document is left out, unless nothing else is left. */
function headlineCards<T extends { checked: boolean }>(cards: T[]): T[] {
  const ok = cards.filter((c) => c.checked);
  return ok.length > 0 ? ok : cards;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const lang = (String(form.get("lang") ?? "en") in LANGUAGES ? form.get("lang") : "en") as LangCode;

    let text = String(form.get("text") ?? "").trim();
    let pages = 1;
    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) throw new InputError("err.fileTooBig");
      if (file.type !== "application/pdf") throw new InputError("err.notPdf");
      const out = await textFromPdf(new Uint8Array(await file.arrayBuffer()));
      text = out.text;
      pages = out.pages;
    }
    if (text.length < 40) {
      throw new InputError("err.noText");
    }

    const kind = detectKind(text);
    const a = await generateJson<CallA>([{ text: promptCallA(lang, text, kind) }]);

    // Server-side check: each quote must exist in the document.
    const result = {
      ...a,
      text,
      key_cards: headlineCards((a.key_cards ?? []).slice(0, 4).map((c) => checkItem(c, text))),
      deadlines: (a.deadlines ?? []).map((d) => checkItem(d, text)),
      actions: (a.actions ?? []).map((d) => checkItem(d, text)),
      pages,
      lang,
      kind,
    };
    await record((st) => {
      st.documents++;
      bump(st.languages, lang);
      bump(st.kinds, kindOf(text));
      st.deadlines += result.deadlines.length;
    });
    return NextResponse.json(result);
  } catch (e) {
    return failure(e, "err.generic", "analyze");
  }
}
