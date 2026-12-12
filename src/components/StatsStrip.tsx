"use client";

import { useEffect, useState } from "react";
import { useT } from "./LangProvider";
import StatSplit from "./StatSplit";
import { useCountUp } from "./useCountUp";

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
const fmt = (n: number) => n.toLocaleString("en-IN");

function Tile({ value, label }: { value: number; label: string }) {
  const n = useCountUp(value);
  return (
    <div className="min-w-0 rounded-xl border border-line bg-paper p-3">
      <p className="num text-2xl font-bold leading-none text-ink">{fmt(n)}</p>
      <p className="mt-1.5 text-xs leading-snug text-muted sm:text-sm">{label}</p>
    </div>
  );
}

/** Anonymous, live numbers from everyone who used the app. Hidden if the numbers cannot be loaded. */
export default function StatsStrip() {
  const t = useT();
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then(setS)
      .catch(() => setS(null));
  }, []);
  const kindNames = { rent: t("kind.rent"), school: t("kind.school"), insurance: t("kind.insurance"), legal: t("kind.legal"), other: t("kind.other") };
  const docs = useCountUp(s?.documents ?? 0);
  if (!s) return null;

  // Too few papers for a meaningful chart: show a short line instead.
  if (s.documents < 10) {
    return (
      <section aria-label={t("stats.aria")} className="rounded-2xl border border-line bg-card p-5 lg:col-span-2">
        <p className="text-lg font-semibold">
          <span className="num text-brand-dark">{fmt(docs)}</span>{" "}
          {t(s.documents === 1 ? "stats.one" : "stats.many")}
        </p>
        <p className="text-sm text-muted">{t("stats.count")}</p>
      </section>
    );
  }

  return (
    <section aria-label={t("stats.aria")} className="rounded-2xl border border-line bg-card p-4 lg:col-span-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <p className="eyebrow w-full">{t("stats.read")}</p>
        <p className="display num !text-4xl leading-none text-brand-dark">{fmt(docs)}</p>
        <p className="text-base font-semibold">{t(s.documents === 1 ? "stats.explained1" : "stats.explainedN")}</p>
        <p className="short-hide w-full text-sm text-muted">
          {t("stats.since", { date: new Date(s.since).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) })}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Tile value={s.warnings} label={t("stats.risky")} />
        <Tile value={s.gaps} label={t("stats.left")} />
        <Tile value={s.refused} label={t("stats.refused")} />
      </div>

      {/* The breakdowns are the first thing dropped on a short window, so the page never scrolls. */}
      <div className="stats-extra mt-3 grid gap-4 sm:grid-cols-2">
        <StatSplit title={t("stats.languages")} data={s.languages} names={LANG_NAMES} />
        <StatSplit title={t("stats.kinds")} data={s.kinds} names={kindNames} />
      </div>
    </section>
  );
}
