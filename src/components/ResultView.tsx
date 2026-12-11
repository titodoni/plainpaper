import AskButton from "./AskButton";
import ChatBox from "./ChatBox";
import Checklist from "./Checklist";
import DeadlinesList from "./DeadlinesList";
import DetailsPanel from "./DetailsPanel";
import GapsList from "./GapsList";
import KeyCards from "./KeyCards";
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
  onStartOver: () => void;
};

export default function ResultView(p: Props) {
  const r = p.result;
  const suggestions = [
    "What do I need to do?",
    "What happens if I do nothing?",
    ...(p.risks?.gaps.slice(0, 1).map((g) => `Does the document say: ${(g.item ?? "").toLowerCase()}?`) ?? []),
  ];

  return (
    <div lang={p.lang} className="result-stack">
      <ResultHeader
        documentType={r.document_type}
        pages={r.pages}
        fromPhoto={p.fromPhoto}
        getText={() => summaryText(r, p.done)}
        onStartOver={p.onStartOver}
      />
      <KeyCards r={r} />
      <ResultInsight high={p.risks?.watch_outs.filter((w) => w.level === "high").length ?? 0} ready={!!p.risks} />

      {/* Wide screens: understanding in the main column, doing and asking in the side rail.
          The DOM order is the reading order, so keyboard order matches what you see. */}
      <div className="result-grid">
        <div className="result-main">
          <SummaryCard summary={r.plain_summary} lang={p.lang} />
          <WatchOuts risks={p.risks} busy={p.risksBusy} error={p.risksError} />
          <GapsList risks={p.risks} busy={p.risksBusy} />
        </div>
        <div className="result-rail">
          <Checklist actions={r.actions} done={p.done} onToggle={p.onToggle} />
          <DeadlinesList deadlines={r.deadlines} />
          <ChatBox docText={p.docText} lang={p.lang} suggestions={suggestions} />
        </div>
      </div>
      <DetailsPanel docText={p.docText} lang={p.lang} />
      <AskButton />
    </div>
  );
}
