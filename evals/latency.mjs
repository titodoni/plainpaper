#!/usr/bin/env node
// Time the full upload flow on one PDF, the way the app runs it: extract, then analyze and risks together.
// Usage: node evals/latency.mjs <pdf> <baseUrl> <server-log-file>
// The server must run with LOG_MODEL_CALLS=1 and write its output to the log file, so model requests can be counted.
import { readFile } from "node:fs/promises";
import path from "node:path";

const [, , pdfPath, base = "http://localhost:3203", logFile] = process.argv;
if (!pdfPath || !logFile) { console.error("Usage: node evals/latency.mjs <pdf> <baseUrl> <server-log-file>"); process.exit(2); }

const count = async () => (await readFile(logFile, "utf8")).split("\n").filter((l) => l.startsWith("model-call ")).length;
const t0 = Date.now();
const secs = (t) => ((Date.now() - t) / 1000).toFixed(1);

const before = await count();
const fd = new FormData();
fd.append("file", new File([await readFile(pdfPath)], path.basename(pdfPath), { type: "application/pdf" }));
let t = Date.now();
const ex = await (await fetch(base + "/api/extract", { method: "POST", body: fd })).json();
console.log(`extract            ${secs(t)}s   pages=${ex.pages} chars=${ex.text?.length}`);

t = Date.now();
const form = new FormData(); form.append("text", ex.text); form.append("lang", "en");
const [an, rk] = await Promise.all([
  fetch(base + "/api/analyze", { method: "POST", body: form }).then(async (r) => ({ ok: r.ok, ms: Date.now() - t })),
  fetch(base + "/api/risks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: ex.text, lang: "en" }) }).then(async (r) => ({ ok: r.ok, ms: Date.now() - t, body: await r.json() })),
]);
console.log(`analyze            ${(an.ms / 1000).toFixed(1)}s   ok=${an.ok}`);
console.log(`risks              ${(rk.ms / 1000).toFixed(1)}s   ok=${rk.ok} watch_outs=${rk.body.watch_outs?.length} gaps=${rk.body.gaps?.length} incomplete=${!!rk.body.incomplete}`);
console.log(`\nUPLOAD FLOW (extract + analyze + risks): ${secs(t0)}s total, ${(await count()) - before} model requests`);
