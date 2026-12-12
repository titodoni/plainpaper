import { NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { fail, failure } from "@/lib/api-error";
import { LANGUAGES, NOT_SAID, type LangCode } from "@/lib/prompts/languages";
import { promptChat } from "@/lib/prompts/chat";
import { quoteInSource } from "@/lib/verify";
import { relevantExcerpt } from "@/lib/excerpt";
import { record } from "@/lib/stats";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const question = String(body.question ?? "").trim().slice(0, 500);
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    const history = (Array.isArray(body.history) ? body.history : [])
      .slice(-4)
      .map((h: { q?: unknown; a?: unknown }) => ({ q: String(h.q ?? "").slice(0, 500), a: String(h.a ?? "").slice(0, 800) }));
    if (text.length < 40 || question.length < 2) {
      return fail(question.length < 2 ? "err.noQuestion" : "err.noDoc", 400);
    }

    const r = await generateJson<{ found?: boolean; answer?: string; quote?: string }>([
      { text: promptChat(lang, relevantExcerpt(text, question), history, question) },
    ]);

    // An answer is shown only when its quote is really in the document.
    const grounded = r.found === true && !!r.answer && !!r.quote && quoteInSource(r.quote, text);
    await record((st) => {
      st.questions++;
      if (!grounded) st.refused++;
    });
    if (!grounded) return NextResponse.json({ found: false, answer: NOT_SAID[lang], quote: "" });
    return NextResponse.json({ found: true, answer: r.answer, quote: r.quote });
  } catch (e) {
    return failure(e, "err.generic", "chat");
  }
}
