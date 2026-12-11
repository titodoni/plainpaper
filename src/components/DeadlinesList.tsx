import AddToCalendar from "./AddToCalendar";
import Chip from "./Chip";
import QuoteLine from "./QuoteLine";
import type { Result } from "./types";

export default function DeadlinesList({ deadlines }: { deadlines: Result["deadlines"] }) {
  if (deadlines.length === 0) return null;
  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6" aria-labelledby="dates-h">
      <h2 id="dates-h" className="text-xl font-bold">
        Dates to remember
      </h2>
      <ul className="mt-3 space-y-4">
        {deadlines.map((d, i) => (
          <li key={i}>
            <p className="font-semibold">{d.what}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Chip tone="date">{d.date}</Chip>
              <AddToCalendar title={d.what} dateText={d.date} />
            </div>
            {d.consequence && <p className="mt-1 text-sm">If you miss it: {d.consequence}</p>}
            <QuoteLine c={d} />
          </li>
        ))}
      </ul>
    </section>
  );
}
