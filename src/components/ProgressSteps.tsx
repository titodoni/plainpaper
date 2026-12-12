"use client";

import { useEffect, useState } from "react";
import { useT } from "./LangProvider";
import Icon from "./Icon";

const STEPS = ["prog.s1", "prog.s2", "prog.s3", "prog.s4"] as const;

// Seconds after the text is ready at which we move to the next step.
const STEP_AT = [0, 0, 6, 13];

type Props = { analyzing: boolean; fromPhoto: boolean; fromPaste: boolean; onCancel: () => void };

export default function ProgressSteps({ analyzing, fromPhoto, fromPaste, onCancel }: Props) {
  const t = useT();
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
  const labels = STEPS.map((k, i) => t(i === 0 && fromPhoto ? "prog.s1photo" : i === 0 && fromPaste ? "prog.s1paste" : k));

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-line bg-card p-5 lg:m-auto lg:border-0 lg:p-0" aria-label="Progress">
      <h2 className="sec-h mb-3">{t(fromPaste ? "prog.titlePaste" : "prog.title")}</h2>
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
                <span className="sr-only">{state === "done" ? ` ${t("prog.done")}` : state === "now" ? ` ${t("prog.now")}` : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {secs >= 15 && <p className="mt-3 text-sm text-muted">{t("prog.long")}</p>}
      <button
        type="button"
        onClick={onCancel}
        className="mt-4 min-h-12 rounded-xl border border-line px-5 font-semibold transition hover:border-brand"
      >
        {t("up.cancel")}
      </button>
    </section>
  );
}
