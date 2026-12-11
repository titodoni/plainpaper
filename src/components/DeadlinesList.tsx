import AddToCalendar from "./AddToCalendar";
import Chip from "./Chip";
import QuoteLine from "./QuoteLine";
import type { Result } from "./types";

export default function DeadlinesList({ deadlines }: { deadlines: Result["deadlines"] }) {
  if (deadlines.length === 0) return null;
  return (
    <section className="card" aria-labelledby="dates-h">
      <h2 id="dates-h" className="sec-h">
        Dates to remember
      </h2>
      <ul className="mt-3 divide-y divide-line">
        {deadlines.map((d, i) => (
          <li key={i} className="py-3 first:pt-0 last:pb-0">
            <p className="font-semibold">{d.what}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Chip tone="date">{d.date}</Chip>
              <AddToCalendar title={d.what} dateText={d.date} />
            </div>
            {d.consequence && <p className="mt-1 text-sm text-muted">If you miss it: {d.consequence}</p>}
            <QuoteLine c={d} />
          </li>
        ))}
      </ul>
    </section>
  );
}
