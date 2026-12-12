"use client";

// The desk: the document on the left, the explanation on the right. All state lives in useAnalysis.
import Disclaimer from "./Disclaimer";
import DocSheet from "./DocSheet";
import EmptyArt from "./EmptyArt";
import ErrorCard from "./ErrorCard";
import AppHeader from "./AppHeader";
import HomeHero from "./HomeHero";
import { useLang, useT } from "./LangProvider";
import Pane from "./Pane";
import ProgressSteps from "./ProgressSteps";
import ResultView from "./ResultView";
import { ResultSkeleton } from "./Skeleton";
import StatsStrip from "./StatsStrip";
import UploadPanel from "./UploadPanel";
import LeaveGuard from "./LeaveGuard";
import { useAnalysis } from "./useAnalysis";

export default function Analyzer() {
  const t = useT();
  const { lang } = useLang();
  const a = useAnalysis(lang);
  const showHome = !a.busy && !a.result;
  const showResult = !!a.result && !a.busy;

  return (
    <div className="wrap flex min-h-0 flex-1 flex-col lg:overflow-hidden">
      <AppHeader canChoose={showHome} resultLang={a.resultLang} />

      {showHome && (
        <div className="pb-5 pt-2 lg:hidden">
          <HomeHero />
        </div>
      )}

      <main id="main" tabIndex={-1} className="grid min-h-0 flex-1 gap-4 pb-3 outline-none lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)] lg:gap-5">
        {/* Left: the document */}
        <Pane title={t("pane.document")} icon="file" className={showResult ? "max-lg:hidden" : ""}>
          {showHome ? (
            <>
              {a.error && <ErrorCard message={a.error} />}
              <UploadPanel
                disabled={a.busy}
                text={a.text}
                onText={a.setText}
                onPdf={(f) => a.run(f, f.name)}
                onPhotos={(files) => a.run(undefined, undefined, files)}
                onPasted={() => a.run()}
                onSample={a.runSample}
              />
            </>
          ) : (
            <DocSheet reading={a.busy} name={a.docName} pages={a.fromPaste ? undefined : a.result?.pages} />
          )}
        </Pane>

        {/* Right: the explanation */}
        <Pane title={t("pane.explanation")} icon="todo" flush={showResult} bare={showHome} className={showHome ? "desk-bg" : ""}>
          {showHome && (
            <>
              <div className="hidden flex-1 flex-col items-center justify-center text-center lg:flex">
                <EmptyArt />
                <HomeHero />
              </div>
              <StatsStrip />
            </>
          )}

          {a.busy && (
            <>
              <ProgressSteps analyzing={a.analyzing} fromPhoto={a.fromPhoto} fromPaste={a.fromPaste} onCancel={a.startOver} />
              <div className="lg:hidden">
                <ResultSkeleton />
              </div>
            </>
          )}

          {a.result && showResult && (
            <ResultView
              result={a.result}
              risks={a.risks}
              risksBusy={a.risksBusy}
              risksError={a.risksError}
              done={a.done}
              onToggle={(i, v) => a.setDone((d) => ({ ...d, [i]: v }))}
              docText={a.docText}
              lang={a.resultLang}
              fromPhoto={a.fromPhoto}
              fromPaste={a.fromPaste}
              emptyPages={a.emptyPages}
              onStartOver={a.startOver}
            />
          )}
        </Pane>
      </main>

      {!showHome && <Disclaimer />}
      <LeaveGuard active={a.busy || !!a.result} onLeave={a.startOver} />
    </div>
  );
}
