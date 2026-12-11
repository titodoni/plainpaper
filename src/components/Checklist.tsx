import Chip from "./Chip";
import QuoteLine from "./QuoteLine";
import type { Result } from "./types";

type Props = { actions: Result["actions"]; done: Record<number, boolean>; onToggle: (i: number, v: boolean) => void };

export default function Checklist({ actions, done, onToggle }: Props) {
  const total = actions.length;
  if (total === 0) return null;
  const count = actions.filter((_, i) => done[i]).length;
  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="check-h">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="check-h" className="text-xl font-bold">
          Your checklist
        </h2>
        <p className="text-sm font-semibold text-muted" aria-live="polite">
          {count} of {total} done
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Checklist progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-green transition-[width]" style={{ width: `${(count / total) * 100}%` }} />
      </div>
      <ul className="mt-3 space-y-2">
        {actions.map((s, i) => (
          <li key={i}>
            <label className="flex min-h-12 cursor-pointer items-start gap-3 py-1">
              <input
                type="checkbox"
                className="mt-1 h-6 w-6 shrink-0 accent-brand"
                checked={!!done[i]}
                onChange={(e) => onToggle(i, e.target.checked)}
              />
              <span className={done[i] ? "text-muted line-through" : ""}>
                {s.step}
                {s.by_when && (
                  <span className="ml-2 align-middle">
                    <Chip tone="date">{s.by_when}</Chip>
                  </span>
                )}
              </span>
            </label>
            <div className="pl-9">
              <QuoteLine c={s} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
