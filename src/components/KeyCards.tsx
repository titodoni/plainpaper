import { daysUntil, parseDate } from "@/lib/ics";
import AddToCalendar from "./AddToCalendar";
import Icon, { type IconName } from "./Icon";
import QuoteLine from "./QuoteLine";
import type { CardKind, KeyCard, Result } from "./types";

// Each kind of card has its own icon and color, so the colour always means something.
const KINDS: Record<CardKind, { icon: IconName; tone: string; label: string }> = {
  action: { icon: "todo", tone: "border-brand/40 bg-card", label: "text-brand-dark" },
  deadline: { icon: "clock", tone: "border-amber/40 bg-amber-soft", label: "text-amber" },
  money: { icon: "rupee", tone: "border-green/40 bg-green-soft", label: "text-green" },
  outcome: { icon: "info", tone: "border-brand/40 bg-brand-soft", label: "text-brand-dark" },
  limit: { icon: "clock", tone: "border-amber/40 bg-amber-soft", label: "text-amber" },
  risk: { icon: "warn", tone: "border-red/30 bg-red-soft", label: "text-red" },
  benefit: { icon: "check", tone: "border-green/40 bg-green-soft", label: "text-green" },
  contact: { icon: "chat", tone: "border-line bg-card", label: "text-muted" },
};

function relative(dateText: string): string | null {
  const d = parseDate(dateText);
  if (!d) return null;
  const n = daysUntil(d, new Date());
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n > 1) return `in ${n} days`;
  return "this date has passed";
}

function Card({ c }: { c: KeyCard }) {
  const k = KINDS[c.kind] ?? KINDS.action;
  const when = c.kind === "deadline" ? relative(c.value) : null;
  return (
    <div className={`flex flex-col rounded-2xl border p-5 sm:p-6 ${k.tone}`}>
      <p className={`flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest ${k.label}`}>
        <Icon name={k.icon} size={18} /> {c.label}
      </p>
      <p className="num mt-2 text-2xl font-bold leading-snug sm:text-[28px]">{c.value}</p>
      {when && <p className="mt-1 text-base font-semibold text-amber">{when}</p>}
      {c.note && <p className="mt-1 text-base text-muted">{c.note}</p>}
      {c.kind === "deadline" && parseDate(c.value) && (
        <div className="mt-2">
          <AddToCalendar title={c.label} dateText={c.value} />
        </div>
      )}
      <QuoteLine c={c} />
    </div>
  );
}

/** 1 to 4 cards chosen for this document. Nothing is shown when the document gives nothing to act on. */
export default function KeyCards({ r }: { r: Result }) {
  const cards = (r.key_cards ?? []).filter((c) => c.value && c.label);
  if (cards.length === 0) return null;
  const cols = cards.length === 1 ? "" : cards.length === 2 || cards.length === 4 ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <section aria-label="The key points" className={`grid gap-3 ${cols} ${cards.length === 4 ? "xl:grid-cols-4" : ""}`}>
      {cards.map((c, i) => (
        <Card key={i} c={c} />
      ))}
    </section>
  );
}
