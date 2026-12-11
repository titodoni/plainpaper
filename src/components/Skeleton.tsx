export function Bar({ w = "w-full" }: { w?: string }) {
  return <div className={`h-4 animate-pulse rounded bg-line ${w}`} />;
}

/** Placeholder card for a section that is still loading. */
export function SkeletonCard({ title, lines = 2 }: { title?: string; lines?: number }) {
  return (
    <section className="card" aria-busy="true">
      {title ? <h2 className="sec-h">{title}</h2> : <div className="h-5 w-32 animate-pulse rounded bg-line" />}
      <div className="mt-3 space-y-2">
        {Array.from({ length: lines }, (_, i) => (
          <Bar key={i} w={i === lines - 1 ? "w-2/3" : "w-full"} />
        ))}
      </div>
    </section>
  );
}

/** Whole-page skeleton shown behind the progress steps. Same grid as ResultView, so nothing jumps. */
export function ResultSkeleton() {
  return (
    <div className="result-stack" aria-hidden="true">
      <div className="grid gap-3 md:grid-cols-3 md:gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl border border-line bg-line/50" />
        ))}
      </div>
      <div className="result-grid">
        <div className="result-main">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={5} />
        </div>
        <div className="result-rail">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      </div>
    </div>
  );
}
