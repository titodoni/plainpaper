"use client";

import { useRef, useState } from "react";

type Checked = { checked: boolean; quote?: string };
type Result = {
  document_type: string;
  plain_summary: string;
  action_card: Checked & { what?: string; by_when?: string; how_much?: string };
  deadlines: (Checked & { what: string; date: string; consequence?: string })[];
  actions: (Checked & { step: string; by_when?: string })[];
  pages: number;
  lang: string;
};

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "gu", label: "ગુજરાતી" },
] as const;

const SAMPLES = [{ label: "Try a rent agreement", file: "/samples/rent-agreement.pdf" }];

export default function Analyzer() {
  const [lang, setLang] = useState<string>("en");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  async function run(file?: File | Blob, name?: string) {
    setBusy(true);
    setError("");
    setResult(null);
    setDone({});
    try {
      const fd = new FormData();
      fd.set("lang", lang);
      if (file) fd.set("file", file, name ?? "document.pdf");
      else fd.set("text", text);
      const res = await fetch("/api/analyze", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function runSample(url: string) {
    const blob = await (await fetch(url)).blob();
    await run(blob, url.split("/").pop());
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8 sm:py-12" lang={lang}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight">PlainPaper</h1>
        <p className="mt-2 text-lg text-muted">
          Understand any official paper. See what to do, by when, and how much.
        </p>
      </header>

      <section className="mt-6" aria-label="Language">
        <p className="mb-2 text-sm font-semibold text-muted">Explain it in</p>
        <div role="radiogroup" className="grid grid-cols-3 gap-2">
          {LANGS.map((l) => (
            <button
              key={l.code}
              role="radio"
              aria-checked={lang === l.code}
              onClick={() => setLang(l.code)}
              className={`min-h-12 rounded-xl border px-3 font-semibold ${
                lang === l.code ? "border-brand bg-brand text-white" : "border-line bg-card hover:border-brand"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-card p-5" aria-label="Your document">
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && run(e.target.files[0], e.target.files[0].name)}
        />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex min-h-28 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-paper px-4 text-center hover:border-brand disabled:opacity-60"
        >
          <span className="text-lg font-semibold">Choose a PDF</span>
          <span className="text-sm text-muted">Up to 50 pages and 20 MB</span>
        </button>

        <label className="mt-4 block text-sm font-semibold text-muted" htmlFor="paste">
          Or paste the text
        </label>
        <textarea
          id="paste"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-xl border border-line bg-paper p-3"
          placeholder="Paste the text of your document here"
        />
        <button
          onClick={() => run()}
          disabled={busy || text.trim().length < 40}
          className="mt-3 min-h-12 w-full rounded-xl bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          Explain this text
        </button>

        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s.file}
              onClick={() => runSample(s.file)}
              disabled={busy}
              className="min-h-11 rounded-full border border-brand bg-brand-soft px-4 text-sm font-semibold text-brand-dark disabled:opacity-60"
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          We do not store your document. It is sent to Google&apos;s Gemini API to be analyzed.
        </p>
      </section>

      <div aria-live="polite" className="mt-6">
        {busy && <p className="rounded-xl bg-brand-soft p-4 font-semibold text-brand-dark">Reading your document…</p>}
        {error && (
          <p role="alert" className="rounded-xl bg-red-soft p-4 font-semibold text-red">
            {error}
          </p>
        )}
      </div>

      {result && <ResultView r={result} done={done} setDone={setDone} />}

      <footer className="mt-10 border-t border-line pt-4 text-sm text-muted">
        PlainPaper explains your document in plain words. It is not legal, financial or medical advice. For anything
        important or unclear, ask a lawyer, your bank, your doctor or the sender.
      </footer>
    </main>
  );
}

function Tick({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="text-xs font-semibold text-green">✓ Checked against your document</span>
  ) : (
    <span className="text-xs font-semibold text-amber">Please check this line yourself</span>
  );
}

function Quote({ c }: { c: Checked }) {
  if (!c.quote) return null;
  return (
    <details className="mt-2 text-sm text-muted">
      <summary className="cursor-pointer">See the exact line</summary>
      <blockquote className="mt-1 rounded bg-mark/60 p-2">{c.quote}</blockquote>
      <Tick ok={c.checked} />
    </details>
  );
}

function BigCard({ label, value, tone }: { label: string; value?: string; tone: string }) {
  return (
    <div className={`rounded-2xl border border-line p-4 ${tone}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold leading-snug">{value || "The document doesn't say"}</p>
    </div>
  );
}

function ResultView({
  r,
  done,
  setDone,
}: {
  r: Result;
  done: Record<number, boolean>;
  setDone: (d: Record<number, boolean>) => void;
}) {
  const a = r.action_card;
  const total = r.actions.length;
  const count = Object.values(done).filter(Boolean).length;
  return (
    <div className="mt-2 space-y-5">
      <p className="text-sm font-semibold text-muted">
        {r.document_type} · {r.pages} {r.pages === 1 ? "page" : "pages"}
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <BigCard label="Do" value={a.what} tone="bg-card" />
        <BigCard label="By when" value={a.by_when} tone="bg-amber-soft" />
        <BigCard label="How much" value={a.how_much} tone="bg-green-soft" />
      </div>
      <Quote c={a} />

      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="text-lg font-bold">In short</h2>
        <p className="mt-1">{r.plain_summary}</p>
      </section>

      {r.deadlines.length > 0 && (
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">Dates to remember</h2>
          <ul className="mt-2 space-y-3">
            {r.deadlines.map((d, i) => (
              <li key={i}>
                <p className="font-semibold">{d.what}</p>
                <p>
                  <span className="rounded bg-amber-soft px-2 py-0.5 font-semibold text-amber">{d.date}</span>
                </p>
                {d.consequence && <p className="text-sm">If you miss it: {d.consequence}</p>}
                <Quote c={d} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {total > 0 && (
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">
            Your checklist <span className="text-sm font-normal text-muted">{count} of {total} done</span>
          </h2>
          <ul className="mt-2 space-y-3">
            {r.actions.map((s, i) => (
              <li key={i}>
                <label className="flex min-h-11 items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1.5 h-5 w-5 accent-brand"
                    checked={!!done[i]}
                    onChange={(e) => setDone({ ...done, [i]: e.target.checked })}
                  />
                  <span className={done[i] ? "text-muted line-through" : ""}>
                    {s.step}
                    {s.by_when && (
                      <span className="ml-2 rounded bg-amber-soft px-2 py-0.5 text-sm font-semibold text-amber">
                        {s.by_when}
                      </span>
                    )}
                  </span>
                </label>
                <Quote c={s} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
