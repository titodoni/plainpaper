import { NextResponse } from "next/server";
import { generateJson, GeminiError } from "@/lib/gemini";
import { LANGUAGES, type LangCode } from "@/lib/prompts";
import { promptCallC } from "@/lib/prompts-details";
import { markChecked, type RawDetails } from "@/lib/details";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    if (text.length < 40) return NextResponse.json({ error: "No text to read." }, { status: 400 });

    const raw = await generateJson<RawDetails>([{ text: promptCallC(lang, text) }]);
    return NextResponse.json(markChecked(raw, text));
  } catch (e) {
    if (e instanceof GeminiError) return NextResponse.json({ error: e.message }, { status: 502 });
    console.error("details failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "Could not load the details." }, { status: 500 });
  }
}
