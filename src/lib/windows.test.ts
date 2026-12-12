import test from "node:test";
import assert from "node:assert/strict";
import { mapLimit, splitWindows } from "./windows.ts";
import { pageCount } from "./pages.ts";

const book = (pages: number, size: number) =>
  Array.from({ length: pages }, (_, i) => `[Page ${i + 1}]\n${`page ${i + 1} text `.repeat(Math.ceil(size / 14))}`).join("\n\n");

test("a short text is one window", () => {
  assert.deepEqual(splitWindows("[Page 1]\nhello world"), [{ text: "[Page 1]\nhello world" }]);
});

test("a long booklet is split on page boundaries and every page is covered", () => {
  const text = book(40, 2000);
  const wins = splitWindows(text, 20_000);
  assert.ok(wins.length > 1);
  const covered = new Set<number>();
  for (const w of wins) for (let p = w.from!; p <= w.to!; p++) covered.add(p);
  assert.equal(covered.size, 40);
  for (const w of wins) assert.ok(w.text.length <= 20_000 + 2100, "a window stays near the limit");
});

test("each window starts with the last page of the one before", () => {
  const wins = splitWindows(book(40, 2000), 20_000);
  for (let i = 1; i < wins.length; i++) assert.equal(wins[i].from, wins[i - 1].to);
});

test("text without page markers is cut into overlapping chunks", () => {
  const wins = splitWindows("Sentence one is here. ".repeat(4000), 20_000);
  assert.ok(wins.length > 1);
  assert.ok(wins.every((w) => w.from === undefined));
});

test("pageCount reads the markers", () => {
  assert.equal(pageCount(book(7, 100)), 7);
  assert.equal(pageCount("no markers"), 1);
});

test("mapLimit never runs more than the limit and reports failures", async () => {
  let running = 0;
  let peak = 0;
  const out = await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
    running++;
    peak = Math.max(peak, running);
    await new Promise((r) => setTimeout(r, 5));
    running--;
    if (n === 4) throw new Error("boom");
    return n * 2;
  });
  assert.equal(peak, 2);
  assert.deepEqual(out.map((r) => r.status), ["fulfilled", "fulfilled", "fulfilled", "rejected", "fulfilled", "fulfilled"]);
});
