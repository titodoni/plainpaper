import { SkeletonCard } from "./Skeleton";
import type { Risks } from "./types";

export default function GapsList({ risks, busy }: { risks: Risks | null; busy: boolean }) {
  if (busy && !risks) return <SkeletonCard title="What this document doesn't say" lines={2} />;
  if (!risks) return null;
  return (
    <section className="card" aria-labelledby="gaps-h">
      <h2 id="gaps-h" className="sec-h">
        What this document doesn&apos;t say
      </h2>
      {risks.gaps.length === 0 ? (
        <p className="mt-2 text-muted">We did not find anything important that is missing.</p>
      ) : (
        <ul className="tile-grid mt-3">
          {risks.gaps.map((g, i) => (
            <li key={i} className="rounded-xl border border-line bg-paper p-4">
              <h3 className="text-base font-bold leading-snug">{g.item}</h3>
              <p className="mt-1 text-[0.95rem] leading-relaxed">{g.why_it_matters}</p>
              {g.question && (
                <p className="mt-2 text-sm text-muted">
                  <span className="font-semibold text-ink">Ask: </span>&ldquo;{g.question}&rdquo;
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
