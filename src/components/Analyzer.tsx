"use client";

import { useEffect, useRef, useState } from "react";
import { shrinkPhoto } from "@/lib/image";
import DocSheet from "./DocSheet";
import Disclaimer from "./Disclaimer";
import Icon from "./Icon";
import ErrorCard from "./ErrorCard";
import LanguagePicker from "./LanguagePicker";
import { Logo } from "./Logo";
import ProgressSteps from "./ProgressSteps";
import StatsStrip from "./StatsStrip";
import ResultView from "./ResultView";
import { ResultSkeleton } from "./Skeleton";
import UploadPanel from "./UploadPanel";
import { LANGS, type LangCode, type Result, type Risks } from "./types";

const LANG_KEY = "plainpaper-lang";

/** Turns a raw failure into a sentence a person can act on. */
function friendly(e: unknown, fallback: string): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "You seem to be offline. Check your connection and try again.";
  const msg = e instanceof Error ? e.message : "";
  if (!msg || /failed to fetch|networkerror|load failed/i.test(msg)) return fallback;
  return msg;
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

export default function Analyzer() {
  const [lang, setLang] = useState<LangCode>("en");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [risks, setRisks] = useState<Risks | null>(null);
  const [risksBusy, setRisksBusy] = useState(false);
  const [risksError, setRisksError] = useState("");
  const [docText, setDocText] = useState("");
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [resultLang, setResultLang] = useState<LangCode>("en");
  const [docName, setDocName] = useState("");
  const [emptyPages, setEmptyPages] = useState<number[]>([]);

  const runId = useRef(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.some((l) => l.code === saved)) setLang(saved as LangCode); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  function chooseLang(l: LangCode) {
    setLang(l);
    localStorage.setItem(LANG_KEY, l);
  }

  /** Clears everything: results, text, errors, speech. Also stops any request in flight. */
  function startOver() {
    clearResults();
    setText("");
  }

  function clearResults() {
    runId.current++;
    controller.current?.abort();
    window.speechSynthesis?.cancel();
    setBusy(false);
    setAnalyzing(false);
    setFromPhoto(false);
    setError("");
    setResult(null);
    setRisks(null);
    setRisksBusy(false);
    setRisksError("");
    setDocText("");
    setDone({});
    setDocName("");
    setEmptyPages([]);
    window.scrollTo({ top: 0 });
  }

  async function run(file?: File | Blob, name?: string, photos?: File[]) {
    clearResults();
    const id = runId.current;
    const ctl = new AbortController();
    controller.current = ctl;
    const alive = () => runId.current === id;

    setBusy(true);
    setFromPhoto(!!photos?.length);
    setDocName(photos?.length ? `${photos.length} ${photos.length === 1 ? "photo" : "photos"}` : (name ?? "Pasted text"));
    setResultLang(lang);
    try {
      // Step 1: get the text of the document.
      let docText = text;
      let pages = 1;
      if (photos && photos.length > 0) {
        const fd = new FormData();
        for (const p of photos) fd.append("images", await shrinkPhoto(p));
        const ex = await fetch("/api/extract", { method: "POST", body: fd, signal: ctl.signal });
        const exData = await ex.json();
        if (!ex.ok) throw new Error(exData.error ?? "We could not read this photo. Try a clearer photo, with the page flat and well lit.");
        docText = exData.text;
        pages = exData.pages;
      } else if (file) {
        const fd = new FormData();
        fd.set("file", file, name ?? "document.pdf");
        const ex = await fetch("/api/extract", { method: "POST", body: fd, signal: ctl.signal });
        const exData = await ex.json();
        if (!ex.ok) throw new Error(exData.error ?? "We could not read this file.");
        docText = exData.text;
        pages = exData.pages;
        if (Array.isArray(exData.emptyPages)) setEmptyPages(exData.emptyPages);
      }
      if (!alive()) return;
      setDocText(docText);
      setAnalyzing(true);

      // Step 2: the risky-terms check starts at the same time as the main analysis.
      setRisksBusy(true);
      fetch("/api/risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang }),
        signal: ctl.signal,
      })
        .then(async (r) => {
          const d = await r.json();
          if (!r.ok) throw new Error(d.error ?? "Could not check the risky terms.");
          if (alive()) setRisks(d);
        })
        .catch((e) => {
          if (alive() && !isAbort(e)) setRisksError(friendly(e, "Could not check the risky terms."));
        })
        .finally(() => {
          if (alive()) setRisksBusy(false);
        });

      const fd2 = new FormData();
      fd2.set("lang", lang);
      fd2.set("text", docText);
      const res = await fetch("/api/analyze", { method: "POST", body: fd2, signal: ctl.signal });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong on our side. Try again.");
      if (alive()) setResult({ ...data, pages });
    } catch (e) {
      if (alive() && !isAbort(e)) {
        setError(friendly(e, "Something went wrong on our side. Try again."));
        setRisksBusy(false);
      }
    } finally {
      if (alive()) {
        setBusy(false);
        setAnalyzing(false);
      }
    }
  }

  async function runSample(url: string) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error("This sample is not available yet.");
      await run(await resp.blob(), url.split("/").pop());
    } catch (e) {
      setError(friendly(e, "We could not load the sample. Check your connection."));
    }
  }

  const showHome = !busy && !result;
  const langName = LANGS.find((l) => l.code === resultLang)?.label ?? "";

  const hero = (
    <>
      <h1 className="display max-w-[20ch] text-balance">Understand any official paper. In your language.</h1>
      <p className="hero-tag mt-3 max-w-[40ch] text-lg text-muted">
        Upload it, take a photo, or paste the text. We explain it in plain words, flag risky terms, and show the exact line behind every answer.
      </p>
    </>
  );

  return (
    <div className="wrap flex min-h-0 flex-1 flex-col lg:overflow-hidden">
      <header className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <Logo size={30} />
        <p className="hidden items-center gap-1.5 text-sm text-muted md:ml-auto md:flex">
          <Icon name="lock" size={14} /> We do not keep your document.
        </p>
        <div className="w-full md:ml-0 md:w-auto">
          {showHome ? (
            <LanguagePicker lang={lang} onChange={chooseLang} />
          ) : (
            <p className="rounded-full bg-[#efebe3] px-4 py-2.5 text-sm font-semibold max-md:text-center">
              Explained in <span lang={resultLang}>{langName}</span>
            </p>
          )}
        </div>
      </header>

      {showHome && <div className="pb-5 pt-2 lg:hidden">{hero}</div>}

      <main id="main" tabIndex={-1} className="grid min-h-0 flex-1 gap-4 pb-3 outline-none lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)] lg:gap-5">
        {/* Left: the document */}
        <Pane title="Your document" icon="file" className={result && !busy ? "max-lg:hidden" : ""}>
          {showHome ? (
            <>
              {error && <ErrorCard message={error} />}
              <UploadPanel
                disabled={busy}
                text={text}
                onText={setText}
                onPdf={(f) => run(f, f.name)}
                onPhotos={(files) => run(undefined, undefined, files)}
                onPasted={() => run()}
                onSample={runSample}
              />
            </>
          ) : (
            <DocSheet reading={busy} name={docName} pages={result?.pages} />
          )}
        </Pane>

        {/* Right: the explanation */}
        <Pane title="Explanation" icon="todo" flush={!!result && !busy} bare={showHome} className={showHome ? "desk-bg" : ""}>
          {showHome && (
            <>
              <div className="hidden flex-1 flex-col items-center justify-center text-center lg:flex">
                <EmptyArt />
                {hero}
              </div>
              <StatsStrip />
            </>
          )}

          {busy && (
            <>
              <ProgressSteps analyzing={analyzing} fromPhoto={fromPhoto} onCancel={startOver} />
              <div className="lg:hidden">
                <ResultSkeleton />
              </div>
            </>
          )}

          {result && !busy && (
            <ResultView
              result={result}
              risks={risks}
              risksBusy={risksBusy}
              risksError={risksError}
              done={done}
              onToggle={(i, v) => setDone((d) => ({ ...d, [i]: v }))}
              docText={docText}
              lang={resultLang}
              fromPhoto={fromPhoto}
              emptyPages={emptyPages}
              onStartOver={startOver}
            />
          )}
        </Pane>
      </main>

      {!showHome && <Disclaimer />}
    </div>
  );
}

function Pane({
  title,
  icon,
  className = "",
  flush,
  bare,
  children,
}: {
  title: string;
  icon: "file" | "todo";
  className?: string;
  flush?: boolean;
  bare?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-card ${
        bare ? "max-lg:border-0 max-lg:bg-transparent" : ""
      } ${className}`}
    >
      <h2
        className={`flex flex-none items-center gap-2 border-b border-line px-4 py-3 text-sm font-bold uppercase tracking-wider text-muted ${
          bare ? "max-lg:hidden" : ""
        }`}
      >
        <Icon name={icon} size={16} /> {title}
      </h2>
      <div
        className={`flex min-h-0 flex-1 flex-col ${
          flush ? "" : `gap-3 p-4 lg:overflow-hidden ${bare ? "max-lg:p-0" : ""}`
        }`}
      >
        {children}
      </div>
    </section>
  );
}

function EmptyArt() {
  return (
    <svg className="hero-art mb-3 h-auto w-28" viewBox="0 0 160 120" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="38" y="10" width="84" height="100" rx="6" fill="#fff" stroke="#d9d3c7" strokeWidth="2" />
      <path d="M52 34h40M52 48h56M52 62h30" stroke="#e1dccf" strokeWidth="5" />
      <rect x="44" y="70" width="60" height="9" rx="2" fill="#ffe27a" />
      <circle cx="112" cy="90" r="18" fill="#e6f4f1" stroke="#0f766e" strokeWidth="2" />
      <path d="m103 90 7 7 12-13" stroke="#0f766e" strokeWidth="3.5" />
    </svg>
  );
}
