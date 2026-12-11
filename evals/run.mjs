#!/usr/bin/env node
// PlainPaper eval runner. Usage: node evals/run.mjs [baseUrl]   (default http://localhost:3203)
// Needs a running server. Sends each sample PDF through /api/extract, /api/analyze, /api/risks, /api/chat.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3203").replace(/\/$/, "");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PASS_MARK = 80;
const DELAY_MS = 4000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// POST with a pause before each call, and one retry after HTTP 502 or a network error.
async function post(route, makeInit) {
  for (let attempt = 0; attempt < 2; attempt++) {
    await sleep(DELAY_MS);
    try {
      const res = await fetch(BASE + route, { method: "POST", ...makeInit(), signal: AbortSignal.timeout(90_000) });
      const body = await res.json().catch(() => ({}));
      // The app reports an overloaded model as 502, or as 400 with a "busy" message.
      const busy = res.status === 502 || /busy/i.test(body.error ?? "");
      if (busy && attempt === 0) { await sleep(15_000); continue; }
      return { ok: res.ok, status: res.status, body };
    } catch (e) {
      if (attempt === 1) return { ok: false, status: 0, body: { error: String(e.message) } };
      await sleep(10_000);
    }
  }
}

// Lower-case, drop commas inside numbers and the rupee marks.
function norm(s) {
  return String(s).toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/₹/g, "rs ").replace(/\s+/g, " ");
}

function termFound(hay, term) {
  const t = norm(term).trim();
  if (/^\d+$/.test(t)) return new RegExp(`(?<![\\d./])${t}(?!\\d|\\.\\d|/)`).test(hay);
  return hay.includes(t);
}

// "a|b" = any of; "x+y" = all of.
function matches(text, spec) {
  const hay = norm(text);
  return spec.split("|").some((alt) => alt.split("+").every((t) => termFound(hay, t)));
}

// All strings in a value, skipping verbatim quotes and the document text (they would match trivially).
function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) if (k !== "quote" && k !== "text") strings(x, out);
  }
  return out;
}

function checkedItems(a, r) {
  return [...(a.key_cards ?? []), ...(a.deadlines ?? []), ...(a.actions ?? []), ...(r.watch_outs ?? [])]
    .filter((x) => x && typeof x.checked === "boolean" && x.quote);
}

async function runCase(c) {
  const res = { name: c.name, errors: [], checks: [] };
  const add = (cat, label, pass) => res.checks.push({ cat, label, pass });

  const pdf = await readFile(path.join(ROOT, c.pdf));
  const fd = new FormData();
  fd.append("file", new File([pdf], path.basename(c.pdf), { type: "application/pdf" }));
  const ex = await post("/api/extract", () => ({ body: fd }));
  if (!ex.ok) { res.errors.push(`extract ${ex.status}: ${ex.body.error ?? ""}`); return finish(res, c); }
  const text = ex.body.text;

  const form = new FormData();
  form.append("text", text);
  form.append("lang", "en");
  const an = await post("/api/analyze", () => ({ body: form }));
  if (!an.ok) res.errors.push(`analyze ${an.status}: ${an.body.error ?? ""}`);
  const rk = await post("/api/risks", () => ({
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, lang: "en" }),
  }));
  if (!rk.ok) res.errors.push(`risks ${rk.status}: ${rk.body.error ?? ""}`);

  const a = an.ok ? an.body : {}, r = rk.ok ? rk.body : {};
  const analysisText = strings(a).join(" \n ");
  // A fact counts if it appears anywhere in the reader-facing output (summary, cards, warnings, gaps).
  const readerText = analysisText + " \n " + strings(r).join(" \n ");
  for (const f of c.facts) add("facts", f, matches(readerText, f));

  const items = checkedItems(a, r);
  for (const it of items) add("quotes", String(it.quote).slice(0, 40), it.checked === true);

  const woText = (r.watch_outs ?? []).map((w) => `${w.title} ${w.why_it_matters} ${w.quote}`).join(" \n ");
  for (const k of c.watchOuts) add("watchOuts", k, rk.ok && matches(woText, k));
  const gapText = (r.gaps ?? []).map((g) => `${g.item} ${g.why_it_matters} ${g.question}`).join(" \n ");
  for (const k of c.gaps) add("gaps", k, rk.ok && matches(gapText, k));

  for (const q of c.questions) {
    const ch = await post("/api/chat", () => ({
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, lang: "en", question: q.q, history: [] }),
    }));
    if (!ch.ok) { res.errors.push(`chat ${ch.status}: ${q.q}`); add(q.answerable ? "answered" : "refused", q.q, false); continue; }
    res.lastAnswers = [...(res.lastAnswers ?? []), { q: q.q, found: ch.body.found, answer: ch.body.answer }];
    if (q.answerable) add("answered", q.q, ch.body.found === true && matches(ch.body.answer ?? "", q.keyword));
    else add("refused", q.q, ch.body.found === false);
  }
  return finish(res, c, { items: items.length, watch_outs: r.watch_outs, gaps: r.gaps });
}

function finish(res, c, extra = {}) {
  res.extra = extra;
  return res;
}

const CATS = ["facts", "quotes", "watchOuts", "gaps", "refused", "answered"];
const pct = (p, n) => (n === 0 ? null : Math.round((100 * p) / n));
const cell = (p, n) => (n === 0 ? "n/a" : `${p}/${n} ${pct(p, n)}%`);

async function main() {
  const { cases } = JSON.parse(await readFile(path.join(ROOT, "evals/cases.json"), "utf8"));
  console.log(`Running ${cases.length} cases against ${BASE}\n`);
  const results = [];
  for (const c of cases) {
    console.log(`... ${c.name}`);
    results.push(await runCase(c));
  }

  const tally = (checks, cat) => {
    const set = checks.filter((x) => x.cat === cat);
    return { pass: set.filter((x) => x.pass).length, total: set.length };
  };
  const pad = (s, n) => String(s).padEnd(n);
  console.log("\n" + pad("sample", 26) + CATS.map((c) => pad(c, 14)).join(""));
  for (const r of results) {
    console.log(pad(r.name, 26) + CATS.map((c) => { const t = tally(r.checks, c); return pad(cell(t.pass, t.total), 14); }).join(""));
  }
  const all = results.flatMap((r) => r.checks);
  console.log(pad("ALL", 26) + CATS.map((c) => { const t = tally(all, c); return pad(cell(t.pass, t.total), 14); }).join(""));

  console.log("\nFailures:");
  let any = false;
  for (const r of results) {
    for (const f of r.checks.filter((x) => !x.pass)) { any = true; console.log(`  [${r.name}] ${f.cat}: ${f.label}`); }
    for (const e of r.errors) { any = true; console.log(`  [${r.name}] ERROR ${e}`); }
  }
  if (!any) console.log("  none");

  const total = pct(all.filter((x) => x.pass).length, all.length) ?? 0;
  console.log(`\nTOTAL: ${all.filter((x) => x.pass).length}/${all.length} = ${total}% (pass mark ${PASS_MARK}%)`);

  const out = {
    ranAt: new Date().toISOString(), baseUrl: BASE, totalPercent: total,
    byCategory: Object.fromEntries(CATS.map((c) => [c, tally(all, c)])),
    cases: results,
  };
  await writeFile(path.join(ROOT, "evals/last-run.json"), JSON.stringify(out, null, 2) + "\n");
  process.exit(total < PASS_MARK ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
