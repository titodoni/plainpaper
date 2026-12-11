#!/usr/bin/env node
// Usage: node scripts/lang-check.mjs <hi|gu> [file.pdf|file.txt] [--base http://localhost:3201] [--question "..."]
// Calls the local server in English and in the chosen language, prints them side by side,
// and exits 1 if a number from the English action card, deadlines or actions is missing
// (as digits) from the translated output.
import { readFile } from "node:fs/promises";
import { basename } from "node:path";

const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args.splice(i, 2)[1] : def;
};
const base = flag("--base", "http://localhost:3201");
const question = flag("--question", "How much is the security deposit and when is it returned?");
const [lang, file = "public/samples/rent-agreement.pdf"] = args;
if (!["hi", "gu"].includes(lang)) {
  console.error("Usage: node scripts/lang-check.mjs <hi|gu> [file.pdf|file.txt] [--base URL] [--question Q]");
  process.exit(2);
}

// Keep in sync with src/lib/lang-check.ts
const toAscii = (s) =>
  [...s].map((ch) => {
    const c = ch.codePointAt(0);
    for (const zero of [0x0966, 0x0ae6]) if (c >= zero && c <= zero + 9) return String(c - zero);
    return ch;
  }).join("");
const numbersIn = (s) => toAscii(s).replace(/(\d),(?=\d)/g, "$1").match(/\d+(?:\.\d+)?/g) ?? [];

// Retries when the model service is busy (HTTP 502, or 400 with a "busy" message from analyze), which happens when many calls run at once.
async function post(path, body, tries = 8) {
  const res = await fetch(base + path, { method: "POST", ...body });
  const json = await res.json().catch(() => ({}));
  if (res.ok) return json;
  if ((res.status === 502 || /busy/i.test(json.error ?? "")) && tries > 1) {
    await new Promise((r) => setTimeout(r, 8000));
    return post(path, body, tries - 1);
  }
  throw new Error(`${path}: ${json.error ?? res.status}`);
}
const asJson = (o) => ({ headers: { "content-type": "application/json" }, body: JSON.stringify(o) });

async function getText() {
  if (file.endsWith(".txt")) return (await readFile(file, "utf8"));
  const form = new FormData();
  form.set("file", new File([await readFile(file)], basename(file), { type: "application/pdf" }));
  return (await post("/api/extract", { body: form })).text;
}

async function runAll(text, l) {
  const form = () => {
    const f = new FormData();
    f.set("text", text);
    f.set("lang", l);
    return f;
  };
  // One call at a time: the model service rate-limits when calls run in parallel.
  const a = await post("/api/analyze", { body: form() });
  const b = await post("/api/risks", asJson({ text, lang: l }));
  const c = await post("/api/chat", asJson({ text, lang: l, question, history: [] }));
  return { a, b, c };
}

// Flatten the parts that carry numbers/deadlines into labelled lines.
function numberFields(a) {
  const out = [];
  (a.key_cards ?? []).forEach((c, i) => out.push([`key_cards[${i}]`, [c.label, c.value, c.note].join(" | ")]));
  (a.deadlines ?? []).forEach((d, i) => out.push([`deadlines[${i}]`, [d.what, d.date, d.consequence].join(" | ")]));
  (a.actions ?? []).forEach((d, i) => out.push([`actions[${i}]`, [d.step, d.by_when].join(" | ")]));
  return out;
}

function show(title, en, tr) {
  console.log(`\n=== ${title} ===`);
  console.log(`EN: ${en || "-"}`);
  console.log(`${lang.toUpperCase()}: ${tr || "-"}`);
}

const text = await getText();
console.log(`Document: ${file} (${text.length} characters), language: ${lang}`);
const en = await runAll(text, "en");
const tr = await runAll(text, lang);

show("Summary", en.a.plain_summary, tr.a.plain_summary);
for (let i = 0; i < Math.max(en.a.key_cards?.length ?? 0, tr.a.key_cards?.length ?? 0); i++)
  show(`Key card ${i + 1}`, [en.a.key_cards?.[i]?.label, en.a.key_cards?.[i]?.value].join(": "), [tr.a.key_cards?.[i]?.label, tr.a.key_cards?.[i]?.value].join(": "));
const n = Math.max(en.a.deadlines.length, tr.a.deadlines.length);
for (let i = 0; i < n; i++) {
  const f = (d) => d && `${d.what} | ${d.date} | ${d.consequence}`;
  show(`Deadline ${i + 1}`, f(en.a.deadlines[i]), f(tr.a.deadlines[i]));
}
en.a.actions.forEach((x, i) => show(`Action ${i + 1}`, `${x.step} (${x.by_when})`, tr.a.actions[i] && `${tr.a.actions[i].step} (${tr.a.actions[i].by_when})`));
en.b.watch_outs.forEach((w, i) => {
  const t = tr.b.watch_outs[i];
  show(`Watch-out ${i + 1} [${w.level}]`, `${w.title}: ${w.why_it_matters}`, t && `${t.title}: ${t.why_it_matters}`);
});
show("Chat", `${en.c.answer} [found=${en.c.found}]`, `${tr.c.answer} [found=${tr.c.found}]`);

// Number check: every number in the English action card, deadlines and actions must appear in the translation.
const enFields = numberFields(en.a);
// The model picks a slightly different set of deadlines on each run (also in English), so a number
// counts as present if it appears anywhere in the translated analysis, risks or chat answer.
const trAll = [
  ...numberFields(tr.a).map(([, v]) => v ?? ""), tr.a.plain_summary,
  ...tr.b.watch_outs.map((w) => `${w.title} ${w.why_it_matters}`), tr.c.answer,
].join(" ");
let missing = 0;
console.log("\n=== Number check (English action card, deadlines, actions -> translation) ===");
for (const [label, value] of enFields) {
  const nums = [...new Set(numbersIn(value ?? ""))];
  const gone = nums.filter((x) => !numbersIn(trAll).includes(x));
  if (nums.length) console.log(`${gone.length ? "MISSING" : "ok     "} ${label}: ${nums.join(", ")}${gone.length ? `  (missing: ${gone.join(", ")})` : ""}`);
  missing += gone.length;
}
// Quotes must be identical in meaning: report any the server could not verify in the document.
const unchecked = [...(tr.a.key_cards ?? []), ...tr.a.deadlines, ...tr.a.actions].filter((x) => x && x.quote && x.checked === false).length;
console.log(`Quotes not found verbatim in the document (translated run): ${unchecked}`);
// Warning only: Latin-letter words left in the explanation text (names and Rs are expected).
const explain = [
  tr.a.plain_summary, ...numberFields(tr.a).map(([, v]) => v),
  ...tr.b.watch_outs.map((w) => `${w.title} ${w.why_it_matters}`), tr.c.answer,
].join(" ");
const latin = [...new Set((explain.match(/[A-Za-z][A-Za-z'-]+/g) ?? []).filter((w) => w !== "Rs"))];
console.log(`English words left in explanation (check by eye, names are fine): ${latin.join(", ") || "none"}`);
console.log(missing ? `\nFAIL: ${missing} number(s) missing` : "\nPASS: all numbers present");
process.exit(missing ? 1 : 0);
