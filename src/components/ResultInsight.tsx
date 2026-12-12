"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useT } from "./LangProvider";

type Data = { documents: number; percentile: number | null };

/** One line that puts this paper in context: how it compares with the others read here. */
export default function ResultInsight({ high, ready }: { high: number; ready: boolean }) {
  const t = useT();
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    if (!ready) return;
    fetch(`/api/stats?high=${high}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setD)
      .catch(() => setD(null));
  }, [high, ready]);
  if (!d || d.documents < 1) return null;

  const docs = d.documents.toLocaleString("en-IN");
  let text: string;
  if (d.percentile !== null && high > 0 && d.percentile >= 50) {
    text = t(high === 1 ? "ins.high1" : "ins.highN", { n: high, p: d.percentile, d: docs });
  } else if (d.percentile !== null && high === 0) {
    text = t("ins.none", { p: 100 - d.percentile, d: docs });
  } else {
    text = t("ins.one", { d: docs });
  }
  return (
    <p className="flex items-start gap-2 rounded-xl bg-brand-soft px-4 py-3 text-base font-semibold text-brand-dark">
      <span className="mt-0.5 shrink-0">
        <Icon name="info" size={20} />
      </span>
      {text}
    </p>
  );
}
