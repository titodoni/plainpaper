"use client";

import { useEffect, useRef, useState } from "react";

type Stats = {
  since: string;
  documents: number;
  languages: Record<string, number>;
  kinds: Record<string, number>;
  warnings: number;
  gaps: number;
  refused: number;
  questions: number;
};

const LANG_NAMES: Record<string, string> = { en: "English", hi: "हिन्दी", gu: "ગુજરાતી", id: "Indonesia" };
const KIND_NAMES: Record<string, string> = {
  rent: "Rent",
  school: "School",
  insurance: "Insurance",
  legal: "Court",
  other: "Other",
};
const COLORS = ["bg-brand", "bg-amber", "bg-green", "bg-red", "bg-muted"];

/** Counts up to `value` once, unless the reader prefers reduced motion. */
function useCountUp(value: number, ms = 900): number {
  const [n, setN] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    // State is only set inside animation-frame callbacks, never synchronously in the effect body.
    let raf = 0;
    const jump = () => {
      raf = requestAnimationFrame(() => setN(value));
    };
    if (!first.current || value === 0) {
      jump();
      return () => cancelAnimationFrame(raf);
    }
    first.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump();
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return n;
}

const fmt = (n: number) => n.toLocaleString("en-IN");

function Split({ title, data, names }: { title: string; data: Record<string, number>; names: Record<string, string> }) {
  const entries = Object.entries(data)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-muted">{title}</p>
      <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-line" role="img" aria-label={title}>
        {entries.map(([k, v], i) => (
          <span key={k} className={COLORS[i % COLORS.length]} style={{ width: `${(v / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {entries.map(([k, v], i) => (
          <li key={k} className="flex items-center gap-1.5">
            <span aria-hidden className={`inline-block h-2.5 w-2.5 rounded-full ${COLORS[i % COLORS.length]}`} />
            {names[k] ?? k} <span className="text-muted">{Math.round((v / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tile({ value, label }: { value: number; label: string }) {
  const n = useCountUp(value);
  return (
    <div className="rounded-xl border border-line bg-paper p-3">
      <p className="num text-2xl font-bold leading-none text-ink">{fmt(n)}</p>
      <p className="mt-1.5 text-sm leading-snug text-muted">{label}</p>
    </div>
  );
}

/** Anonymous, live numbers from everyone who used the app. Hidden if the numbers cannot be loaded. */
export default function StatsStrip() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then(setS)
      .catch(() => setS(null));
  }, []);
  const docs = useCountUp(s?.documents ?? 0);
  if (!s) return null;

  // Too few papers for a meaningful chart: show a short line instead.
  if (s.documents < 10) {
    return (
      <section aria-label="PlainPaper so far" className="rounded-2xl border border-line bg-card p-5 lg:col-span-2">
        <p className="text-lg font-semibold">
          <span className="num text-brand-dark">{fmt(docs)}</span>{" "}
          {s.documents === 1 ? "paper explained" : "papers explained"} so far. Yours could be the next one.
        </p>
        <p className="text-sm text-muted">We count papers. We never keep them.</p>
      </section>
    );
  }

  return (
    <section aria-label="PlainPaper so far" className="rounded-2xl border border-line bg-card p-5 sm:p-6 lg:col-span-2">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <p className="eyebrow">Read so far</p>
          <p className="display num mt-1 !text-5xl leading-none text-brand-dark sm:!text-6xl">{fmt(docs)}</p>
          <p className="mt-2 text-lg font-semibold">
            {s.documents === 1 ? "paper explained" : "papers explained"}
          </p>
          <p className="text-sm text-muted">since {new Date(s.since).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}. We count papers. We never keep them.</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Tile value={s.warnings} label="risky terms flagged" />
          <Tile value={s.gaps} label="things documents left out" />
          <Tile value={s.refused} label={'times we said "the document doesn\u2019t say" instead of guessing'} />
        </div>

        <div className="space-y-4">
          <Split title="Languages" data={s.languages} names={LANG_NAMES} />
          <Split title="What people bring us" data={s.kinds} names={KIND_NAMES} />
        </div>
      </div>
    </section>
  );
}
