import { extractText, getDocumentProxy } from "unpdf";

export const MAX_PAGES = 50;
export const MAX_BYTES = 20 * 1024 * 1024;

export class InputError extends Error {}

export async function textFromPdf(bytes: Uint8Array): Promise<{ text: string; pages: number }> {
  const pdf = await getDocumentProxy(bytes);
  if (pdf.numPages > MAX_PAGES) {
    throw new InputError(`This document has ${pdf.numPages} pages. The limit is ${MAX_PAGES}.`);
  }
  const { text } = await extractText(pdf, { mergePages: false });
  const pages = text.map((t, i) => `[Page ${i + 1}]\n${t}`).join("\n\n");
  return { text: pages, pages: pdf.numPages };
}
