import { SkeletonCard } from "./Skeleton";
import type { Risks } from "./types";

export default function GapsList({ risks, busy }: { risks: Risks | null; busy: boolean }) {
  if (busy && !risks) return <SkeletonCard title="What this document doesn't say" lines={2} />;
  if (!risks) return null;
  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="gaps-h">
      <h2 id="gaps-h" className="text-xl font-bold">
        What this document doesn&apos;t say
      </h2>
      {risks.gaps.length === 0 ? (
        <p className="mt-2 text-muted">We did not find anything important that is missing.</p>
      ) : (
        <ul className="mt-3 space-y-4">
          {risks.gaps.map((g, i) => (
            <li key={i}>
              <p className="font-bold">{g.item}</p>
              <p>{g.why_it_matters}</p>
              {g.question && (
                <p className="mt-1 rounded-lg bg-paper p-2 text-sm">
                  <span className="font-semibold">Ask: </span>&ldquo;{g.question}&rdquo;
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
