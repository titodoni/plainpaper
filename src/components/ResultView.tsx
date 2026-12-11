import type { ReactNode } from "react";
import ActionCards from "./ActionCards";
import ChatBox from "./ChatBox";
import Checklist from "./Checklist";
import DeadlinesList from "./DeadlinesList";
import GapsList from "./GapsList";
import ResultHeader from "./ResultHeader";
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
  onStartOver: () => void;
  /** The "Show all details" content (the Details component). Section is hidden while this is empty. */
  details?: ReactNode;
};

export default function ResultView(p: Props) {
  const r = p.result;
  const suggestions = [
    "How much do I need to pay, and when?",
    "Can I leave early, and what happens if I do?",
    ...(p.risks?.gaps.slice(0, 1).map((g) => `Does the document say: ${(g.item ?? "").toLowerCase()}?`) ?? []),
  ];

  return (
    <div lang={p.lang} className="space-y-5">
      <ResultHeader
        documentType={r.document_type}
        pages={r.pages}
        fromPhoto={p.fromPhoto}
        getText={() => summaryText(r, p.done)}
        onStartOver={p.onStartOver}
      />
      <ActionCards r={r} />
      <SummaryCard summary={r.plain_summary} lang={p.lang} />
      <WatchOuts risks={p.risks} busy={p.risksBusy} error={p.risksError} />
      <Checklist actions={r.actions} done={p.done} onToggle={p.onToggle} />
      <DeadlinesList deadlines={r.deadlines} />
      <GapsList risks={p.risks} busy={p.risksBusy} />

      {/* INTEGRATION POINT: the Details component renders here (see Analyzer.tsx `details`). */}
      {p.details && (
        <details className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <summary className="min-h-12 cursor-pointer text-xl font-bold">Show all details</summary>
          <div className="mt-3">{p.details}</div>
        </details>
      )}

      <ChatBox docText={p.docText} lang={p.lang} suggestions={suggestions} />
    </div>
  );
}
