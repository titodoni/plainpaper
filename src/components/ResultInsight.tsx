"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

type Data = { documents: number; percentile: number | null };

/** One line that puts this paper in context: how it compares with the others read here. */
export default function ResultInsight({ high, ready }: { high: number; ready: boolean }) {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    if (!ready) return;
    fetch(`/api/stats?high=${high}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setD)
      .catch(() => setD(null));
  }, [high, ready]);
  if (!d || d.documents < 1) return null;

  let text: string;
  if (d.percentile !== null && high > 0 && d.percentile >= 50) {
    text = `This paper has ${high} high-risk ${high === 1 ? "term" : "terms"}. More than ${d.percentile}% of the ${d.documents.toLocaleString("en-IN")} papers read here have fewer.`;
  } else if (d.percentile !== null && high === 0) {
    text = `No high-risk terms found. That is true for ${100 - d.percentile}% of the ${d.documents.toLocaleString("en-IN")} papers read here.`;
  } else {
    text = `You are one of ${d.documents.toLocaleString("en-IN")} people who have had a paper explained here.`;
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
