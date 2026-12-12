import { NextResponse } from "next/server";
import { readDetails } from "@/lib/details-read";
import { GeminiError } from "@/lib/gemini";
import { LANGUAGES, type LangCode } from "@/lib/prompts/languages";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    if (text.length < 40) return NextResponse.json({ error: "No text to read." }, { status: 400 });
    return NextResponse.json(await readDetails(text, lang));
  } catch (e) {
    if (e instanceof GeminiError) return NextResponse.json({ error: e.message }, { status: 502 });
    console.error("details failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "Could not load the details." }, { status: 500 });
  }
}
