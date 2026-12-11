import { NextResponse } from "next/server";
import { InputError, MAX_BYTES, textFromPdf } from "@/lib/extract";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new InputError("Please choose a PDF.");
    if (file.size > MAX_BYTES) throw new InputError("This file is bigger than 20 MB.");
    if (file.type !== "application/pdf") throw new InputError("Please upload a PDF, or paste the text.");
    const { text, pages } = await textFromPdf(new Uint8Array(await file.arrayBuffer()));
    if (text.replace(/\[Page \d+\]/g, "").trim().length < 40) {
      throw new InputError("We could not find any text in this PDF. Try a photo of the page instead.");
    }
    return NextResponse.json({ text, pages });
  } catch (e) {
    if (e instanceof InputError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("extract failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "We could not read this file." }, { status: 400 });
  }
}
