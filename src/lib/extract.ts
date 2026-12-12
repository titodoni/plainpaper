import { extractText, getDocumentProxy } from "unpdf";
import type { Key } from "./i18n/index.ts";

export const MAX_PAGES = 50;
export const MAX_BYTES = 20 * 1024 * 1024;

/** A problem with what the reader sent. `code` is an interface key, so the browser can say it in their language. */
export class InputError extends Error {
  code: Key;
  vars?: Record<string, string | number>;
  constructor(code: Key, vars?: Record<string, string | number>) {
    super(code);
    this.code = code;
    this.vars = vars;
  }
}

export async function textFromPdf(bytes: Uint8Array): Promise<{ text: string; pages: number; emptyPages: number[] }> {
  const pdf = await getDocumentProxy(bytes);
  if (pdf.numPages > MAX_PAGES) {
    throw new InputError("err.tooManyPages", { n: pdf.numPages, max: MAX_PAGES });
  }
  const { text } = await extractText(pdf, { mergePages: false });
  const pages = text.map((t, i) => `[Page ${i + 1}]\n${t}`).join("\n\n");
  // A page with almost no text is usually a scan or a picture. Say so, instead of silently skipping it.
  const emptyPages = text.flatMap((t, i) => (t.replace(/\s+/g, "").length < 25 ? [i + 1] : []));
  return { text: pages, pages: pdf.numPages, emptyPages };
}
