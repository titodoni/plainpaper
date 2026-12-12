import Icon from "./Icon";
import Notice from "./Notice";
import QuoteLine from "./QuoteLine";
import { SkeletonCard } from "./Skeleton";
import type { Risks } from "./types";

type Props = { risks: Risks | null; busy: boolean; error: string };

/** Compact tiles, high risk first. Wide areas show two tiles per row. */
export default function WatchOuts({ risks, busy, error }: Props) {
  if (busy && !risks) return <SkeletonCard title="Watch out" lines={3} />;

  const items = [...(risks?.watch_outs ?? [])].sort((a, b) => (a.level === b.level ? 0 : a.level === "high" ? -1 : 1));

  return (
    <section className="card" aria-labelledby="watch-h">
      <h2 id="watch-h" className="sec-h">
        Watch out
      </h2>
      {risks?.incomplete && <Notice>We could not check every page just now. Some warnings may be missing. Try again to check the whole document.</Notice>}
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
      <ul className="tile-grid mt-3">
        {items.map((w, i) => {
          const high = w.level === "high";
          return (
            <li
              key={i}
              className={`flex flex-col rounded-xl border p-4 ${high ? "border-red/30 bg-red-soft" : "border-amber/30 bg-amber-soft"}`}
            >
              <p className={`flex items-center gap-1.5 text-sm font-bold ${high ? "text-red" : "text-amber"}`}>
                <Icon name={high ? "warn" : "info"} size={18} />
                {high ? "High risk" : "Check this"}
              </p>
              <h3 className="mt-1 text-base font-bold leading-snug">{w.title}</h3>
              {w.why_it_matters && <p className="mt-1 text-[0.95rem] leading-relaxed">{w.why_it_matters}</p>}
              <div className="mt-auto pt-1">
                <QuoteLine c={w} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
