"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

const STEPS = [
  "Reading your document",
  "Finding what matters",
  "Checking every line against the original",
  "Writing it in your language",
];

// Seconds after the text is ready at which we move to the next step.
const STEP_AT = [0, 0, 6, 13];

type Props = { analyzing: boolean; fromPhoto: boolean; onCancel: () => void };

export default function ProgressSteps({ analyzing, fromPhoto, onCancel }: Props) {
  const [secs, setSecs] = useState(0);
  // The second at which the text became ready (null while still reading).
  const [analyzingFrom, setAnalyzingFrom] = useState<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  if (analyzing && analyzingFrom === null) setAnalyzingFrom(secs);

  let step = 0;
  if (analyzing && analyzingFrom !== null) {
    const since = secs - analyzingFrom;
    step = STEP_AT.reduce((acc, at, i) => (i > 0 && since >= at ? i : acc), 1);
  }
  const labels = fromPhoto ? ["Reading the text from your photo", ...STEPS.slice(1)] : STEPS;

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-line bg-card p-5 lg:m-auto lg:border-0 lg:p-0" aria-label="Progress">
      <h2 className="sec-h mb-3">Reading your paper</h2>
      <ol className="space-y-1" aria-live="polite">
        {labels.map((label, i) => {
          const state = i < step ? "done" : i === step ? "now" : "todo";
          return (
            <li
              key={label}
              aria-current={state === "now" ? "step" : undefined}
              className={`flex items-center gap-3 py-1.5 transition-colors ${
                state === "now" ? "font-bold text-ink" : state === "done" ? "text-ink" : "text-muted"
              }`}
            >
              <span className={`step-dot ${state}`}>
                {state === "done" && <Icon name="check" size={14} className="draw [&_*]:stroke-[3]" />}
              </span>
              <span>
                {label}
                {state === "now" ? "…" : ""}
                <span className="sr-only">{state === "done" ? " (done)" : state === "now" ? " (now)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {secs >= 15 && <p className="mt-3 text-sm text-muted">Long documents take a little longer.</p>}
      <button
        type="button"
        onClick={onCancel}
        className="mt-4 min-h-12 rounded-xl border border-line px-5 font-semibold transition hover:border-brand"
      >
        Cancel
      </button>
    </section>
  );
}
