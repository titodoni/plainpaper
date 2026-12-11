import Icon from "./Icon";
import QuoteLine from "./QuoteLine";
import { SkeletonCard } from "./Skeleton";
import type { Risks } from "./types";

type Props = { risks: Risks | null; busy: boolean; error: string };

export default function WatchOuts({ risks, busy, error }: Props) {
  if (busy && !risks) return <SkeletonCard title="Watch out" lines={3} />;

  const items = [...(risks?.watch_outs ?? [])].sort((a, b) => (a.level === b.level ? 0 : a.level === "high" ? -1 : 1));

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="watch-h">
      <h2 id="watch-h" className="text-xl font-bold">
        Watch out
      </h2>
      {error && (
        <p role="alert" className="mt-2 flex items-start gap-2 rounded-xl bg-red-soft p-3 text-red">
          <Icon name="warn" /> <span>We could not check this part. {error}</span>
        </p>
      )}
      {risks && items.length === 0 && (
        <p className="mt-2 flex items-center gap-2 rounded-xl bg-green-soft p-3 font-semibold text-green">
          <Icon name="check" /> We did not find unusual or risky terms.
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {items.map((w, i) => {
          const high = w.level === "high";
          return (
            <li
              key={i}
              className={`rounded-xl border p-4 ${high ? "border-red/30 bg-red-soft" : "border-amber/30 bg-amber-soft"}`}
            >
              <p className={`flex items-center gap-2 text-sm font-extrabold uppercase ${high ? "text-red" : "text-amber"}`}>
                <Icon name={high ? "warn" : "info"} size={18} />
                {high ? "High risk: could cost you money or rights" : "Check this"}
              </p>
              <p className="mt-1 text-lg font-bold">{w.title}</p>
              {w.why_it_matters && (
                <p className="mt-1">
                  <span className="font-semibold">Why it matters to you: </span>
                  {w.why_it_matters}
                </p>
              )}
              <QuoteLine c={w} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
