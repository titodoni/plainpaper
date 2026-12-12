"use client";

import type { ReactNode } from "react";
import type { DetailsData } from "@/lib/details";
import { useT } from "./LangProvider";

export type { DetailsData } from "@/lib/details";

const LOOKS_LIKE_VALUE = /\d/;

function Chip({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "green" | "brand" }) {
  const cls =
    tone === "green"
      ? "bg-green-soft text-green"
      : tone === "brand"
        ? "bg-brand-soft text-brand-dark"
        : "bg-amber-soft text-amber";
  return <span className={`inline-block rounded-full px-3 py-1 text-base font-semibold ${cls}`}>{children}</span>;
}

function Verified({ checked }: { checked: boolean }) {
  const t = useT();
  return checked ? (
    <span className="text-sm font-medium text-green">
      <span aria-hidden>✓ </span>{t("quote.checked")}
    </span>
  ) : (
    <span className="text-sm font-medium text-amber">
      <span aria-hidden>! </span>{t("quote.unchecked")}
    </span>
  );
}

function Quote({ quote, checked }: { quote: string; checked: boolean }) {
  const t = useT();
  if (!quote) return null;
  return (
    <details className="mt-2">
      <summary className="flex min-h-12 cursor-pointer items-center text-base font-medium text-brand">
        {t("quote.see")}
      </summary>
      <blockquote className="mt-1 rounded-lg bg-mark/60 px-3 py-2 text-base text-ink">&ldquo;{quote}&rdquo;</blockquote>
      <p className="mt-1 mb-2">
        <Verified checked={checked} />
      </p>
    </details>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="border-t border-line px-4 py-4 first:border-t-0">
      <h3 className="mb-3 text-lg font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

const Card = ({ children }: { children: ReactNode }) => (
  <li className="rounded-xl border border-line bg-card p-3">{children}</li>
);

export default function Details({ data }: { data: DetailsData }) {
  const t = useT();
  const mine = data.obligations.filter((o) => o.who === "you");
  const theirs = data.obligations.filter((o) => o.who !== "you");
  const empty =
    !data.key_facts.length && !data.amounts.length && !data.obligations.length && !data.says_vs_means.length;

  return (
    <div className="rounded-xl border border-line bg-card">
      <div>
        {empty && <p className="px-4 py-4 text-muted">{t("det.empty")}</p>}

        <Section title={t("det.facts")} count={data.key_facts.length}>
          <ul className="space-y-3">
            {data.key_facts.map((f, i) => (
              <Card key={i}>
                <p className="text-sm text-muted">{f.label}</p>
                <p className="mt-1">{LOOKS_LIKE_VALUE.test(f.value) ? <Chip tone="brand">{f.value}</Chip> : f.value}</p>
                <Quote quote={f.quote} checked={f.checked} />
              </Card>
            ))}
          </ul>
        </Section>

        <Section title={t("det.amounts")} count={data.amounts.length}>
          <ul className="space-y-3">
            {data.amounts.map((a, i) => (
              <Card key={i}>
                <p className="text-sm text-muted">{a.label}</p>
                <p className="mt-1">
                  <Chip>{a.value}</Chip>
                </p>
                {a.consequence && (
                  <p className="mt-2">
                    <span className="font-semibold">{t("det.ifNotPaid")}</span>
                    {a.consequence}
                  </p>
                )}
                <Quote quote={a.quote} checked={a.checked} />
              </Card>
            ))}
          </ul>
        </Section>

        <Section title={t("det.duties")} count={data.obligations.length}>
          {[
            { heading: t("det.youMust"), items: mine },
            { heading: t("det.theyMust"), items: theirs },
          ].map(
            (g) =>
              g.items.length > 0 && (
                <div key={g.heading} className="mb-4 last:mb-0">
                  <h4 className="mb-2 font-semibold text-brand-dark">{g.heading}</h4>
                  <ul className="space-y-3">
                    {g.items.map((o, i) => (
                      <Card key={i}>
                        <p>{o.what}</p>
                        {o.by_when && (
                          <p className="mt-2">
                            <Chip tone="green">{o.by_when}</Chip>
                          </p>
                        )}
                        <Quote quote={o.quote} checked={o.checked} />
                      </Card>
                    ))}
                  </ul>
                </div>
              ),
          )}
        </Section>

        <Section title={t("det.saysMeans")} count={data.says_vs_means.length}>
          <ul className="space-y-3">
            {data.says_vs_means.map((m, i) => (
              <li key={i} className="grid gap-2 md:grid-cols-2 md:gap-4">
                <div className="rounded-xl bg-paper p-3 text-muted">
                  <p className="mb-1 text-sm font-semibold uppercase tracking-wide">{t("det.says")}</p>
                  <p>&ldquo;{m.quote}&rdquo;</p>
                </div>
                <div className="rounded-xl bg-brand-soft p-3 text-ink">
                  <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-brand-dark">{t("det.means")}</p>
                  <p>{m.plain_meaning}</p>
                  <p className="mt-2">
                    <Verified checked={m.checked} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
