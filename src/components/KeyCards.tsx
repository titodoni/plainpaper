import { daysUntil, parseDate } from "@/lib/ics";
import AddToCalendar from "./AddToCalendar";
import Icon, { type IconName } from "./Icon";
import { useT } from "./LangProvider";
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

function relative(dateText: string, t: ReturnType<typeof useT>): string | null {
  const d = parseDate(dateText);
  if (!d) return null;
  const n = daysUntil(d, new Date());
  if (n === 0) return t("rel.today");
  if (n === 1) return t("rel.tomorrow");
  if (n > 1) return t("rel.inDays", { n });
  return t("rel.passed");
}

function Card({ c, wide }: { c: KeyCard; wide: boolean }) {
  const t = useT();
  const k = KINDS[c.kind] ?? KINDS.action;
  const when = c.kind === "deadline" ? relative(c.value, t) : null;
  return (
    <div className={`rise flex flex-col rounded-2xl border p-4 md:p-5 ${wide ? "md:flex-row md:items-center md:gap-10" : ""} ${k.tone}`}>
      <div className={wide ? "md:w-2/5 md:shrink-0" : ""}>
        <p className={`flex items-start gap-2 text-[0.95rem] font-bold leading-snug ${k.label}`}>
          <span className="mt-0.5 shrink-0">
            <Icon name={k.icon} size={18} />
          </span>
          {c.label}
        </p>
        <p className="num key-value mt-2 text-balance">{c.value}</p>
        {when && <p className="mt-1 font-semibold text-amber">{when}</p>}
      </div>
      <div className="flex flex-1 flex-col">
        {c.note && <p className="mt-1 text-[0.95rem] leading-snug text-muted">{c.note}</p>}
        {c.kind === "deadline" && parseDate(c.value) && (
          <div className="mt-2">
            <AddToCalendar title={c.label} dateText={c.value} />
          </div>
        )}
        <div className="mt-auto pt-1">
          <QuoteLine c={c} />
        </div>
      </div>
    </div>
  );
}

/** 1 to 4 cards chosen for this document. Nothing is shown when the document gives nothing to act on. */
export default function KeyCards({ r }: { r: Result }) {
  const t = useT();
  const cards = (r.key_cards ?? []).filter((c) => c.value && c.label);
  if (cards.length === 0) return null;
  // Sized by the room each card has, not by the screen: the pane is narrower than the window.
  const cols = cards.length === 1 ? "" : "grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]";
  return (
    <section aria-label={t("keys.aria")} className={`grid gap-3 ${cols}`}>
      {cards.map((c, i) => (
        <Card key={i} c={c} wide={cards.length === 1} />
      ))}
    </section>
  );
}
