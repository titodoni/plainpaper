import { NextResponse } from "next/server";
import { readDetails } from "@/lib/details-read";
import { fail, failure } from "@/lib/api-error";
import { LANGUAGES, type LangCode } from "@/lib/prompts/languages";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "");
    const lang = (String(body.lang) in LANGUAGES ? body.lang : "en") as LangCode;
    if (text.length < 40) return fail("err.noDoc", 400);
    return NextResponse.json(await readDetails(text, lang));
  } catch (e) {
    return failure(e, "err.details", "details");
  }
}
