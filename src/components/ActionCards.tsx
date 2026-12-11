import { daysUntil, parseDate } from "@/lib/ics";
import AddToCalendar from "./AddToCalendar";
import Chip from "./Chip";
import Icon, { type IconName } from "./Icon";
import QuoteLine from "./QuoteLine";
import type { Result } from "./types";

function relative(dateText: string): string | null {
  const d = parseDate(dateText);
  if (!d) return null;
  const n = daysUntil(d, new Date());
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n > 1) return `in ${n} days`;
  return "this date has passed";
}

type CardProps = { label: string; icon: IconName; value?: string; tone: string; children?: React.ReactNode };

function BigCard({ label, icon, value, tone, children }: CardProps) {
  return (
    <div className={`flex flex-col rounded-2xl border p-5 sm:p-6 ${value ? tone : "border-line bg-paper"}`}>
      <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-muted">
        <Icon name={icon} size={18} /> {label}
      </p>
      {value ? (
        <div className="mt-2 text-2xl font-bold leading-snug sm:text-[28px]">{children ?? value}</div>
      ) : (
        <p className="mt-2 text-lg font-semibold text-muted">Not stated</p>
      )}
      {!value && <p className="text-sm text-muted">The document doesn&apos;t say.</p>}
    </div>
  );
}

export default function ActionCards({ r }: { r: Result }) {
  const a = r.action_card;
  // Documents with no deadline and no amount (a court order, a notice, a law) have nothing to act on:
  // skip the three cards and let the summary speak.
  if (!a.by_when && !a.how_much) return null;
  const when = a.by_when ? relative(a.by_when) : null;
  return (
    <section aria-label="The 10-second answer">
      <div className="grid gap-3 md:grid-cols-3">
        <BigCard label="Do" icon="todo" value={a.what} tone="border-brand/40 bg-card" />
        <BigCard label="By when" icon="clock" value={a.by_when} tone="border-amber/40 bg-amber-soft">
          <Chip tone="date">
            <span className="text-xl sm:text-2xl">{a.by_when}</span>
          </Chip>
          {when && <p className="mt-1 text-base font-semibold text-amber">{when}</p>}
          {a.by_when && (
            <div className="mt-2">
              <AddToCalendar title={a.what ?? r.document_type} dateText={a.by_when} />
            </div>
          )}
        </BigCard>
        <BigCard label="How much" icon="rupee" value={a.how_much} tone="border-green/40 bg-green-soft" />
      </div>
      <QuoteLine c={a} />
    </section>
  );
}
