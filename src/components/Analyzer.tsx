"use client";

import { useRef, useState } from "react";
import { shrinkPhoto } from "@/lib/image";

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

type Risks = {
  watch_outs: { level: "high" | "check"; title?: string; why_it_matters?: string; quote?: string; checked: boolean }[];
  gaps: { item?: string; why_it_matters?: string; question?: string }[];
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
  const [risks, setRisks] = useState<Risks | null>(null);
  const [risksBusy, setRisksBusy] = useState(false);
  const [risksError, setRisksError] = useState("");
  const [docText, setDocText] = useState("");
  const [done, setDone] = useState<Record<number, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState("Reading your document…");

  async function run(file?: File | Blob, name?: string, photos?: File[]) {
    setBusy(true);
    setError("");
    setResult(null);
    setRisks(null);
    setRisksError("");
    setDone({});
    try {
      // Step 1: get the text of the document.
      let docText = text;
      let pages = 1;
      if (photos && photos.length > 0) {
        setReading("Preparing your photo…");
        const fd = new FormData();
        for (const p of photos) fd.append("images", await shrinkPhoto(p));
        setReading("Reading the text from your photo…");
        const ex = await fetch("/api/extract", { method: "POST", body: fd });
        const exData = await ex.json();
        if (!ex.ok) throw new Error(exData.error ?? "We could not read this photo.");
        docText = exData.text;
        pages = exData.pages;
      } else if (file) {
        setReading("Reading your document…");
        const fd = new FormData();
        fd.set("file", file, name ?? "document.pdf");
        const ex = await fetch("/api/extract", { method: "POST", body: fd });
        const exData = await ex.json();
        if (!ex.ok) throw new Error(exData.error ?? "We could not read this file.");
        docText = exData.text;
        pages = exData.pages;
      }

      setDocText(docText);

      // Step 2: the risky-terms check starts at the same time as the main analysis.
      setRisksBusy(true);
      fetch("/api/risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang }),
      })
        .then(async (r) => {
          const d = await r.json();
          if (!r.ok) throw new Error(d.error ?? "Could not check the risky terms.");
          setRisks(d);
        })
        .catch((e) => setRisksError(e instanceof Error ? e.message : "Could not check the risky terms."))
        .finally(() => setRisksBusy(false));

      const fd2 = new FormData();
      fd2.set("lang", lang);
      fd2.set("text", docText);
      const res = await fetch("/api/analyze", { method: "POST", body: fd2 });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult({ ...data, pages });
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

        <input
          ref={photoRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) run(undefined, undefined, files);
          }}
        />
        <button
          onClick={() => photoRef.current?.click()}
          disabled={busy}
          className="mt-3 min-h-12 w-full rounded-xl border border-brand bg-brand-soft px-4 font-semibold text-brand-dark disabled:opacity-60"
        >
          Take or choose a photo of the page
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
        {busy && <p className="rounded-xl bg-brand-soft p-4 font-semibold text-brand-dark">{reading}</p>}
        {error && (
          <p role="alert" className="rounded-xl bg-red-soft p-4 font-semibold text-red">
            {error}
          </p>
        )}
      </div>

      {result && (
        <ResultView r={result} done={done} setDone={setDone} risks={risks} risksBusy={risksBusy} risksError={risksError} docText={docText} lang={lang} />
      )}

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
  risks,
  risksBusy,
  risksError,
  docText,
  lang,
}: {
  r: Result;
  done: Record<number, boolean>;
  setDone: (d: Record<number, boolean>) => void;
  risks: Risks | null;
  risksBusy: boolean;
  risksError: string;
  docText: string;
  lang: string;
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

      <section className="rounded-2xl border border-line bg-card p-5" aria-label="Watch out">
        <h2 className="text-lg font-bold">Watch out</h2>
        {risksBusy && <p className="mt-2 text-muted">Checking for risky terms…</p>}
        {risksError && <p className="mt-2 text-red">{risksError}</p>}
        {risks && risks.watch_outs.length === 0 && (
          <p className="mt-2 text-green font-semibold">We did not find unusual or risky terms.</p>
        )}
        <ul className="mt-2 space-y-3">
          {risks?.watch_outs.map((w, i) => (
            <li
              key={i}
              className={`rounded-xl border p-3 ${
                w.level === "high" ? "border-red/30 bg-red-soft" : "border-amber/30 bg-amber-soft"
              }`}
            >
              <p className={`text-xs font-bold uppercase ${w.level === "high" ? "text-red" : "text-amber"}`}>
                {w.level === "high" ? "⚠ Could cost you money or rights" : "● Check this"}
              </p>
              <p className="font-semibold">{w.title}</p>
              <p>{w.why_it_matters}</p>
              <Quote c={w} />
            </li>
          ))}
        </ul>
      </section>

      {risks && risks.gaps.length > 0 && (
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-lg font-bold">What this document doesn&apos;t say</h2>
          <ul className="mt-2 space-y-3">
            {risks.gaps.map((g, i) => (
              <li key={i}>
                <p className="font-semibold">{g.item}</p>
                <p className="text-sm">{g.why_it_matters}</p>
                {g.question && <p className="mt-1 text-sm text-muted">Ask: &ldquo;{g.question}&rdquo;</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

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

      <ChatBox
        docText={docText}
        lang={lang}
        suggestions={[
          "How much do I need to pay, and when?",
          "Can I leave early, and what happens if I do?",
          ...(risks?.gaps.slice(0, 1).map((g) => `Does the document say: ${(g.item ?? "").toLowerCase()}?`) ?? []),
        ]}
      />
    </div>
  );
}

type Msg = { q: string; a?: string; quote?: string; found?: boolean; error?: string };

function ChatBox({ docText, lang, suggestions }: { docText: string; lang: string; suggestions: string[] }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(question: string) {
    const clean = question.trim();
    if (!clean || busy) return;
    setQ("");
    setBusy(true);
    const history = msgs.filter((m) => m.a).map((m) => ({ q: m.q, a: m.a }));
    setMsgs((m) => [...m, { q: clean }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang, question: clean, history }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "Something went wrong.");
      setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, a: d.answer, quote: d.quote, found: d.found } : x)));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, error: msg } : x)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="Ask this document">
      <h2 className="text-lg font-bold">Ask this document</h2>
      <p className="text-sm text-muted">Answers come only from your document, with the line they come from.</p>

      {msgs.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              disabled={busy}
              className="min-h-11 rounded-full border border-brand bg-brand-soft px-4 text-left text-sm font-semibold text-brand-dark disabled:opacity-60"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 space-y-4" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i}>
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl bg-brand px-4 py-2 text-white">{m.q}</p>
            {!m.a && !m.error && <p className="mt-2 text-muted">Looking in your document…</p>}
            {m.error && <p className="mt-2 text-red">{m.error}</p>}
            {m.a && (
              <div className={`mt-2 rounded-2xl border p-3 ${m.found ? "border-line bg-paper" : "border-amber/30 bg-amber-soft"}`}>
                <p className="font-semibold">{m.a}</p>
                {m.found && m.quote && (
                  <>
                    <blockquote className="mt-2 rounded bg-mark/60 p-2 text-sm">{m.quote}</blockquote>
                    <p className="mt-1 text-xs font-semibold text-green">✓ From your document</p>
                  </>
                )}
                {!m.found && <p className="mt-1 text-sm text-muted">You could ask the sender, or a professional you trust.</p>}
              </div>
            )}
          </div>
        ))}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={500}
          placeholder="Type your question"
          aria-label="Your question"
          className="min-h-12 flex-1 rounded-xl border border-line bg-paper px-3"
        />
        <button
          type="submit"
          disabled={busy || q.trim().length < 2}
          className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </section>
  );
}
