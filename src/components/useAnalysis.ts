"use client";

// Everything that happens between "the reader picks a document" and "the result is on screen":
// read the text, check the risky terms and analyse in parallel, keep one request alive at a time.
import { useRef, useState } from "react";
import { shrinkPhoto } from "@/lib/image";
import type { Key } from "@/lib/i18n";
import { apiMessage } from "@/lib/i18n/api-message";
import { useT } from "./LangProvider";
import type { LangCode, Result, Risks } from "./types";

const isAbort = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

export function useAnalysis(lang: LangCode) {
  const t = useT();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [fromPaste, setFromPaste] = useState(false);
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

  /** Turns a raw failure into a sentence a person can act on, in the reader's language. */
  function friendly(e: unknown, fallback: Key): string {
    if (typeof navigator !== "undefined" && !navigator.onLine) return t("err.offline");
    const msg = e instanceof Error ? e.message : "";
    if (!msg || /failed to fetch|networkerror|load failed/i.test(msg)) return t(fallback);
    return msg;
  }

  /** Clears everything: results, errors, speech. Also stops any request in flight. */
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

  function startOver() {
    clearResults();
    setText("");
  }

  async function run(file?: File | Blob, name?: string, photos?: File[]) {
    clearResults();
    const id = runId.current;
    const ctl = new AbortController();
    controller.current = ctl;
    const alive = () => runId.current === id;

    setBusy(true);
    setFromPhoto(!!photos?.length);
    setFromPaste(!file && !photos?.length);
    setDocName(photos?.length ? (photos.length === 1 ? t("doc.photo1") : t("doc.photoN", { n: photos.length })) : (name ?? t("doc.pasted")));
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
        if (!ex.ok) throw new Error(apiMessage(t, exData, "err.photo"));
        docText = exData.text;
        pages = exData.pages;
      } else if (file) {
        const fd = new FormData();
        fd.set("file", file, name ?? "document.pdf");
        const ex = await fetch("/api/extract", { method: "POST", body: fd, signal: ctl.signal });
        const exData = await ex.json();
        if (!ex.ok) throw new Error(apiMessage(t, exData, "err.file"));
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
          if (!r.ok) throw new Error(apiMessage(t, d, "err.risks"));
          if (alive()) setRisks(d);
        })
        .catch((e) => {
          if (alive() && !isAbort(e)) setRisksError(friendly(e, "err.risks"));
        })
        .finally(() => {
          if (alive()) setRisksBusy(false);
        });

      const fd2 = new FormData();
      fd2.set("lang", lang);
      fd2.set("text", docText);
      const res = await fetch("/api/analyze", { method: "POST", body: fd2, signal: ctl.signal });
      const data = await res.json();
      if (!res.ok) throw new Error(apiMessage(t, data, "err.generic"));
      if (alive()) setResult({ ...data, pages });
    } catch (e) {
      if (alive() && !isAbort(e)) {
        setError(friendly(e, "err.generic"));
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
      if (!resp.ok) throw new Error(t("err.sampleMissing"));
      await run(await resp.blob(), url.split("/").pop());
    } catch (e) {
      setError(friendly(e, "err.sampleLoad"));
    }
  }

  return {
    text, setText, busy, analyzing, fromPhoto, fromPaste, error, result, risks, risksBusy, risksError,
    docText, done, setDone, resultLang, docName, emptyPages, run, runSample, startOver,
  };
}
