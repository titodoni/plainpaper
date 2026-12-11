export function Bar({ w = "w-full" }: { w?: string }) {
  return <div className={`h-4 animate-pulse rounded bg-line ${w}`} />;
}

/** Placeholder card for a section that is still loading. */
export function SkeletonCard({ title, lines = 2 }: { title?: string; lines?: number }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5" aria-busy="true">
      {title ? <h2 className="text-lg font-bold">{title}</h2> : <div className="h-5 w-32 animate-pulse rounded bg-line" />}
      <div className="mt-3 space-y-2">
        {Array.from({ length: lines }, (_, i) => (
          <Bar key={i} w={i === lines - 1 ? "w-2/3" : "w-full"} />
        ))}
      </div>
    </section>
  );
}

/** Whole-page skeleton shown behind the progress steps. */
export function ResultSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border border-line bg-line/50" />
        ))}
      </div>
      <SkeletonCard lines={3} />
      <SkeletonCard lines={2} />
    </div>
  );
}
