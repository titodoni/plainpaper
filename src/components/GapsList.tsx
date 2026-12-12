import { useT } from "./LangProvider";
import { SkeletonCard } from "./Skeleton";
import type { Risks } from "./types";

export default function GapsList({ risks, busy }: { risks: Risks | null; busy: boolean }) {
  const t = useT();
  if (busy && !risks) return <SkeletonCard title={t("gaps.title")} lines={2} />;
  if (!risks) return null;
  return (
    <section className="card" aria-labelledby="gaps-h">
      <h2 id="gaps-h" className="sec-h">
        {t("gaps.title")}
      </h2>
      {risks.gaps.length === 0 ? (
        <p className="mt-2 text-muted">{t("gaps.none")}</p>
      ) : (
        <ul className="tile-grid mt-3">
          {risks.gaps.map((g, i) => (
            <li key={i} className="rounded-xl border border-line bg-paper p-4">
              <h3 className="text-base font-bold leading-snug">{g.item}</h3>
              <p className="mt-1 text-[0.95rem] leading-relaxed">{g.why_it_matters}</p>
              {g.question && (
                <p className="mt-2 text-sm text-muted">
                  <span className="font-semibold text-ink">{t("gaps.ask")}</span>&ldquo;{g.question}&rdquo;
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
