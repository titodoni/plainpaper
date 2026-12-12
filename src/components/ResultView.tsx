"use client";

import { useRef, useState } from "react";
import ChatBox from "./ChatBox";
import Checklist from "./Checklist";
import DeadlinesList from "./DeadlinesList";
import DetailsPanel from "./DetailsPanel";
import GapsList from "./GapsList";
import Icon, { type IconName } from "./Icon";
import KeyCards from "./KeyCards";
import Notice from "./Notice";
import ResultHeader from "./ResultHeader";
import ResultInsight from "./ResultInsight";
import SummaryCard from "./SummaryCard";
import WatchOuts from "./WatchOuts";
import { summaryText } from "./summaryText";
import type { Result, Risks } from "./types";

type Props = {
  result: Result;
  risks: Risks | null;
  risksBusy: boolean;
  risksError: string;
  done: Record<number, boolean>;
  onToggle: (i: number, v: boolean) => void;
  docText: string;
  lang: string;
  fromPhoto: boolean;
  /** Pages that had no text (scans), found when the PDF was read. */
  emptyPages?: number[];
  onStartOver: () => void;
};

const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "summary" },
  { id: "watch", label: "Watch out", icon: "warn" },
  { id: "todo", label: "Dates and steps", icon: "todo" },
  { id: "ask", label: "Ask", icon: "chat" },
  { id: "details", label: "All details", icon: "file" },
];

export default function ResultView(p: Props) {
  const r = p.result;
  const [tab, setTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const suggestions = [
    "What do I need to do?",
    "What happens if I do nothing?",
    ...(p.risks?.gaps.slice(0, 1).map((g) => `Does the document say: ${(g.item ?? "").toLowerCase()}?`) ?? []),
  ];
  const high = p.risks?.watch_outs.filter((w) => w.level === "high").length ?? 0;
  const watchCount = p.risks?.watch_outs.length ?? 0;
  const hasTodo = r.actions.length > 0 || r.deadlines.length > 0;

  function onKey(e: React.KeyboardEvent) {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + TABS.length) % TABS.length;
    setTab(n);
    tabRefs.current[n]?.focus();
  }

  // Hidden panels stay mounted, so a chat in progress is not lost when you look at another tab. They still print.
  const panel = (i: number) =>
    `fade flex-col gap-5 p-4 lg:min-h-0 lg:flex-1 lg:overflow-auto ${tab === i ? "flex" : "hidden print:flex"}`;

  return (
    <div lang={p.lang} className="flex min-h-0 flex-1 flex-col">
      <ResultHeader
        documentType={r.document_type}
        pages={r.pages}
        fromPhoto={p.fromPhoto}
        getText={() => summaryText(r, p.done)}
        onStartOver={p.onStartOver}
      />

      <div
        role="tablist"
        aria-label="Sections of the explanation"
        onKeyDown={onKey}
        className="no-print flex flex-none gap-1 overflow-x-auto overflow-y-hidden border-b border-line px-3"
      >
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === i}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === i ? 0 : -1}
            onClick={() => setTab(i)}
            className={`-mb-px flex min-h-12 flex-none items-center gap-1.5 border-b-2 px-3 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${
              tab === i ? "border-brand text-brand-dark" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <Icon name={t.icon} size={17} />
            {t.label}
            {t.id === "watch" && watchCount > 0 && (
              <span className={`rounded-full px-1.5 text-xs font-bold ${high > 0 ? "bg-red-soft text-red" : "bg-amber-soft text-amber"}`}>
                {watchCount}
              </span>
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" className={panel(0)}>
        {!!p.emptyPages?.length && (
          <Notice>
            {p.emptyPages.length === 1 ? "Page" : "Pages"} {p.emptyPages.join(", ")} had no text to read (they may be scans), so{" "}
            {p.emptyPages.length === 1 ? "it was" : "they were"} left out. Add a photo of {p.emptyPages.length === 1 ? "that page" : "those pages"} to cover{" "}
            {p.emptyPages.length === 1 ? "it" : "them"}.
          </Notice>
        )}
        <KeyCards r={r} />
        <ResultInsight high={high} ready={!!p.risks} />
        <SummaryCard summary={r.plain_summary} lang={p.lang} />
      </div>

      <div role="tabpanel" id="panel-watch" aria-labelledby="tab-watch" className={panel(1)}>
        <WatchOuts risks={p.risks} busy={p.risksBusy} error={p.risksError} />
        <GapsList risks={p.risks} busy={p.risksBusy} />
      </div>

      <div role="tabpanel" id="panel-todo" aria-labelledby="tab-todo" className={panel(2)}>
        {!hasTodo && <p className="text-muted">We did not find dates or steps in this document.</p>}
        <Checklist actions={r.actions} done={p.done} onToggle={p.onToggle} />
        <DeadlinesList deadlines={r.deadlines} />
      </div>

      <div role="tabpanel" id="panel-ask" aria-labelledby="tab-ask" className={panel(3)}>
        <ChatBox docText={p.docText} lang={p.lang} suggestions={suggestions} />
      </div>

      <div role="tabpanel" id="panel-details" aria-labelledby="tab-details" className={panel(4)}>
        <DetailsPanel docText={p.docText} lang={p.lang} active={tab === 4} />
      </div>
    </div>
  );
}
