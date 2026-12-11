"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

const STEPS = [
  "Reading your document",
  "Finding dates and amounts",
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
    <section className="rounded-2xl border border-line bg-card p-5" aria-label="Progress">
      <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-500"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 space-y-2" aria-live="polite">
        {labels.map((label, i) => {
          const state = i < step ? "done" : i === step ? "now" : "todo";
          return (
            <li
              key={label}
              aria-current={state === "now" ? "step" : undefined}
              className={`flex items-center gap-3 ${
                state === "now" ? "font-bold text-ink" : state === "done" ? "text-green" : "text-muted"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm ${
                  state === "done"
                    ? "border-green bg-green-soft"
                    : state === "now"
                      ? "border-brand bg-brand-soft text-brand-dark"
                      : "border-line"
                }`}
              >
                {state === "done" ? <Icon name="check" size={16} /> : i + 1}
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
        className="mt-4 min-h-12 rounded-xl border border-line px-5 font-semibold hover:border-brand"
      >
        Cancel
      </button>
    </section>
  );
}
