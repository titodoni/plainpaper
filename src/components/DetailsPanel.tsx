"use client";

import { useState } from "react";
import Details, { type DetailsData } from "./Details";

type State = { status: "idle" | "loading" | "error" | "ready"; data?: DetailsData; error?: string };

/** The closed "Show all details" section. The details are fetched the first time it is opened. */
export default function DetailsPanel({ docText, lang }: { docText: string; lang: string }) {
  const [state, setState] = useState<State>({ status: "idle" });

  async function load() {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: docText, lang }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "Could not load the details.");
      setState({ status: "ready", data: d });
    } catch (e) {
      setState({ status: "error", error: e instanceof Error ? e.message : "Could not load the details." });
    }
  }

  return (
    <details
      className="rounded-2xl border border-line bg-card p-5 sm:p-6"
      onToggle={(e) => {
        if (e.currentTarget.open && (state.status === "idle" || state.status === "error")) load();
      }}
    >
      <summary className="min-h-12 cursor-pointer text-xl font-bold">Show all details</summary>
      <div className="mt-3" aria-live="polite">
        {state.status === "loading" && <p className="text-muted">Getting all the details from your document…</p>}
        {state.status === "error" && (
          <p className="text-red">
            {state.error} Close this section and open it again to retry.
          </p>
        )}
        {state.status === "ready" && state.data && <Details data={state.data} />}
      </div>
    </details>
  );
}
