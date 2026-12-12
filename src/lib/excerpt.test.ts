import test from "node:test";
import assert from "node:assert/strict";
import { relevantExcerpt } from "./excerpt.ts";

const pages = (n: number) =>
  Array.from({ length: n }, (_, i) => `[Page ${i + 1}]\n${i === 30 ? "The cataract surgery limit is Rs 30,000 per eye. " : ""}${"filler words about nothing. ".repeat(60)}`).join("\n\n");

test("a short document is sent whole", () => {
  assert.equal(relevantExcerpt("[Page 1]\nshort", "anything"), "[Page 1]\nshort");
});

test("a long document keeps page 1 and the page that matches the question", () => {
  const text = pages(80);
  const out = relevantExcerpt(text, "What is the cataract limit per eye?", 10_000);
  assert.ok(out.length <= 10_000 + 2000);
  assert.ok(out.includes("[Page 1]"));
  assert.ok(out.includes("cataract surgery limit"));
  assert.ok(out.length < text.length / 3);
});
