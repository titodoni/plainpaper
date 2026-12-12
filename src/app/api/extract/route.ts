import { NextResponse } from "next/server";
import { InputError, MAX_BYTES, textFromPdf } from "@/lib/extract";
import { generateJson, GeminiError } from "@/lib/gemini";
import { fail, failure } from "@/lib/api-error";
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
      if (images.length > MAX_IMAGES) throw new InputError("err.tooManyPhotos", { n: MAX_IMAGES });
      const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [
        { text: promptTranscribe() },
      ];
      for (const img of images) {
        if (!IMAGE_TYPES.includes(img.type)) throw new InputError("err.photoType");
        if (img.size > 8 * 1024 * 1024) throw new InputError("err.photoBig");
        parts.push({
          inlineData: { mimeType: img.type, data: Buffer.from(await img.arrayBuffer()).toString("base64") },
        });
      }
      const out = await generateJson<{ is_document?: boolean; text?: string }>(parts, { timeoutMs: 50_000 });
      const text = (out.text ?? "").trim();
      if (!out.is_document || text.length < 40) {
        throw new InputError("err.photo");
      }
      return NextResponse.json({ text, pages: images.length, source: "photo" });
    }

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new InputError("err.chooseFile");
    if (file.size > MAX_BYTES) throw new InputError("err.fileTooBig");
    if (file.type !== "application/pdf") throw new InputError("err.notPdf");
    const { text, pages, emptyPages } = await textFromPdf(new Uint8Array(await file.arrayBuffer()));
    if (text.replace(/\[Page \d+\]/g, "").trim().length < 40) {
      throw new InputError("err.pdfNoText");
    }
    return NextResponse.json({ text, pages, source: "pdf", ...(emptyPages.length ? { emptyPages } : {}) });
  } catch (e) {
    // A model failure on a photo gets its own words; anything else here means the file could not be read.
    if (e instanceof GeminiError) return fail("err.photoBusy", 502);
    if (e instanceof InputError) return failure(e, "err.file", "extract");
    // Usually a damaged or unusual PDF: the reader's file is the problem, not the server.
    console.error("extract failed", e instanceof Error ? e.message : "unknown");
    return fail("err.file", 400);
  }
}
