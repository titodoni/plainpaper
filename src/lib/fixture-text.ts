// Test helper: the plain text of a sample or eval fixture written as HTML.
import { readFileSync } from "node:fs";

export function htmlText(relativeToRepo: string): string {
  return readFileSync(new URL(`../../${relativeToRepo}`, import.meta.url), "utf8")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&amp;/g, " ");
}

export const sample = (name: string) => htmlText(`samples/${name}.html`);
export const fixture = (name: string) => htmlText(`evals/fixtures/${name}.html`);
