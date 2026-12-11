import { NextResponse } from "next/server";
import { generateJson, GeminiError } from "@/lib/gemini";
import { LANGUAGES, promptCallB, type LangCode } from "@/lib/prompts";
import { checkItem, normalizeText } from "@/lib/verify";
import { missingItems, missingPromptNote } from "@/lib/gaps";
import { record } from "@/lib/stats";

export const maxDuration = 60;

type B = {
  watch_outs?: { level?: string; title?: string; why_it_matters?: string; quote?: string }[];
  gaps?: { item?: string; why_it_matters?: string; question?: string; keywords?: string[] }[];
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    if (text.length < 40) return NextResponse.json({ error: "No text to check." }, { status: 400 });

    // Items that a document of this kind normally states, confirmed missing by plain text search.
    const { missing } = missingItems(text);
    const b = await generateJson<B>([{ text: promptCallB(lang, text) + missingPromptNote(missing) }]);

    // Warnings are marked checked only if their quote really is in the document.
    const watch_outs = (b.watch_outs ?? []).map((w) =>
      checkItem({ ...w, level: w.level === "high" ? "high" : "check" }, text),
    );

    // A "not stated" gap is dropped if any of its keywords actually appears in the document.
    const haystack = normalizeText(text);
    const modelGaps = (b.gaps ?? []).filter((g) => {
      const keys = (g.keywords ?? []).map(normalizeText).filter((k) => k.length > 3);
      const hits = keys.filter((k) => haystack.includes(k));
      // Drop the gap if a specific phrase (two or more words) is found, or if two keywords are found.
      return !(hits.some((k) => k.includes(" ")) || hits.length >= 2);
    });

    // Confirmed-missing items always appear, even if the model forgot them.
    const gaps = [...modelGaps];
    for (const m of missing) {
      const covered = gaps.some((g) => m.alias.test(`${g.item ?? ""} ${g.question ?? ""}`));
      if (!covered) gaps.push({ item: m.item, why_it_matters: m.why_it_matters, question: m.question });
    }

    const high = watch_outs.filter((w) => w.level === "high").length;
    await record((st) => {
      st.warnings += high;
      st.gaps += gaps.length;
      st.riskBuckets[Math.min(high, st.riskBuckets.length - 1)]++;
    });
    return NextResponse.json({ watch_outs, gaps });
  } catch (e) {
    if (e instanceof GeminiError) return NextResponse.json({ error: e.message }, { status: 502 });
    console.error("risks failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "Could not check the risky terms." }, { status: 500 });
  }
}
