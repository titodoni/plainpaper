import { NextResponse } from "next/server";
import { fail, failure } from "@/lib/api-error";
import { huntRisks } from "@/lib/hunt";
import { LANGUAGES, type LangCode } from "@/lib/prompts/languages";
import { record } from "@/lib/stats";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    if (text.length < 40) return fail("err.noDoc", 400);

    const { kind, watch_outs, gaps, incomplete } = await huntRisks(text, lang);

    const high = watch_outs.filter((w) => w.level === "high").length;
    await record((st) => {
      st.warnings += high;
      st.gaps += gaps.length;
      st.riskBuckets[Math.min(high, st.riskBuckets.length - 1)]++;
    });
    return NextResponse.json({ watch_outs, gaps, kind, ...(incomplete ? { incomplete: true } : {}) });
  } catch (e) {
    return failure(e, "err.risks", "risks");
  }
}
