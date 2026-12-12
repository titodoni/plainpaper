"use client";

import { useEffect, useRef, useState } from "react";
import Details, { type DetailsData } from "./Details";
import { useT } from "./LangProvider";
import { apiMessage } from "@/lib/i18n/api-message";

type State = { status: "idle" | "loading" | "error" | "ready"; data?: DetailsData; error?: string };

/** All the details of the document. Fetched the first time the tab is shown, then kept. */
export default function DetailsPanel({ docText, lang, active }: { docText: string; lang: string; active: boolean }) {
  const t = useT();
  const [state, setState] = useState<State>({ status: "idle" });
  const started = useRef(false);

  async function load() {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(apiMessage(t, d, "err.details"));
      setState({ status: "ready", data: d });
    } catch (e) {
      setState({ status: "error", error: e instanceof Error && !(e instanceof TypeError) ? e.message : t("err.details") });
    }
  }

  useEffect(() => {
    if (active && !started.current) {
      started.current = true;
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <section aria-labelledby="details-h" aria-live="polite">
      <h2 id="details-h" className="sec-h mb-3">
        {t("det.title")}
      </h2>
      {state.status === "loading" && (
        <p className="flex items-center gap-2 text-muted">
          <span className="step-dot run" aria-hidden="true" /> {t("det.loading")}
        </p>
      )}
      {state.status === "error" && (
        <div className="text-red">
          <p>{state.error}</p>
          <button
            type="button"
            onClick={load}
            className="mt-2 min-h-12 rounded-xl border border-line bg-card px-5 font-semibold text-ink hover:border-brand"
          >
            {t("det.retry")}
          </button>
        </div>
      )}
      {state.status === "ready" && state.data && <Details data={state.data} />}
    </section>
  );
}
