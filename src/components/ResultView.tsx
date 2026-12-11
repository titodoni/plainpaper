import ChatBox from "./ChatBox";
import Checklist from "./Checklist";
import DeadlinesList from "./DeadlinesList";
import DetailsPanel from "./DetailsPanel";
import GapsList from "./GapsList";
import KeyCards from "./KeyCards";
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
      <KeyCards r={r} />

      {/* One column on phones, two columns on wide screens: understanding on the left, doing on the right. */}
      <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
        <div className="space-y-5">
          <SummaryCard summary={r.plain_summary} lang={p.lang} />
          <WatchOuts risks={p.risks} busy={p.risksBusy} error={p.risksError} />
          <GapsList risks={p.risks} busy={p.risksBusy} />
          <DetailsPanel docText={p.docText} lang={p.lang} />
        </div>
        <div className="space-y-5">
          <Checklist actions={r.actions} done={p.done} onToggle={p.onToggle} />
          <DeadlinesList deadlines={r.deadlines} />
          <ChatBox docText={p.docText} lang={p.lang} suggestions={suggestions} />
        </div>
      </div>
    </div>
  );
}
