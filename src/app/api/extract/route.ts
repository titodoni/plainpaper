import { NextResponse } from "next/server";
import { InputError, MAX_BYTES, textFromPdf } from "@/lib/extract";
import { generateJson, GeminiError } from "@/lib/gemini";
import { promptTranscribe } from "@/lib/prompts/transcribe";

export const maxDuration = 60;

const MAX_IMAGES = 6;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: Request) {
  try {
    const form = await req.formData();

    // Photos: the model copies the text off the pages, then everything else runs on that text.
    const images = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    if (images.length > 0) {
      if (images.length > MAX_IMAGES) throw new InputError(`Please use at most ${MAX_IMAGES} photos at a time.`);
      const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [
        { text: promptTranscribe() },
      ];
      for (const img of images) {
        if (!IMAGE_TYPES.includes(img.type)) throw new InputError("Please use a JPG, PNG or WebP photo.");
        if (img.size > 8 * 1024 * 1024) throw new InputError("A photo is too large. Try again with a smaller one.");
        parts.push({
          inlineData: { mimeType: img.type, data: Buffer.from(await img.arrayBuffer()).toString("base64") },
        });
      }
      const out = await generateJson<{ is_document?: boolean; text?: string }>(parts, { timeoutMs: 50_000 });
      const text = (out.text ?? "").trim();
      if (!out.is_document || text.length < 40) {
        throw new InputError(
          "We could not read a document in this photo. Try again with the page flat, well lit and filling the picture.",
        );
      }
      return NextResponse.json({ text, pages: images.length, source: "photo" });
    }

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new InputError("Please choose a PDF or a photo.");
    if (file.size > MAX_BYTES) throw new InputError("This file is bigger than 20 MB.");
    if (file.type !== "application/pdf") throw new InputError("Please upload a PDF, or a photo of the page.");
    const { text, pages, emptyPages } = await textFromPdf(new Uint8Array(await file.arrayBuffer()));
    if (text.replace(/\[Page \d+\]/g, "").trim().length < 40) {
      throw new InputError("We could not find any text in this PDF. Try a photo of the page instead.");
    }
    return NextResponse.json({ text, pages, source: "pdf", ...(emptyPages.length ? { emptyPages } : {}) });
  } catch (e) {
    if (e instanceof InputError) return NextResponse.json({ error: e.message }, { status: 400 });
    if (e instanceof GeminiError) {
      return NextResponse.json({ error: "We could not read the photo just now. Please try again." }, { status: 502 });
    }
    console.error("extract failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "We could not read this file." }, { status: 400 });
  }
}
