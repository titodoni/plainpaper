"use client";

// Stops an accidental Back (or a closed tab) from throwing the result away. While a document is being
// read or explained, Back stays on the page and asks first. Refresh and tab close get the browser's own warning.
import { useEffect, useRef, useState } from "react";
import { useT } from "./LangProvider";

const MARK = "plainpaper-result";

export default function LeaveGuard({ active, onLeave }: { active: boolean; onLeave: () => void }) {
  const t = useT();
  const [asking, setAsking] = useState(false);
  const stay = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!active) return;
    history.pushState({ [MARK]: true }, "");
    const onPop = () => {
      // Put our entry back, so the page stays where it is, and ask.
      history.pushState({ [MARK]: true }, "");
      setAsking(true);
    };
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("popstate", onPop);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("beforeunload", onUnload);
      setAsking(false);
      // Remove our own entry, so the next Back goes where the reader came from.
      if (history.state?.[MARK]) history.back();
    };
  }, [active]);

  useEffect(() => {
    if (asking) stay.current?.focus();
  }, [asking]);

  if (!asking) return null;
  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="presentation">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="guard-title"
        aria-describedby="guard-body"
        onKeyDown={(e) => e.key === "Escape" && setAsking(false)}
        className="w-full max-w-sm rounded-2xl border border-line bg-card p-5 shadow-xl"
      >
        <h2 id="guard-title" className="text-lg font-bold">
          {t("guard.title")}
        </h2>
        <p id="guard-body" className="mt-2 text-muted">
          {t("guard.body")}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onLeave} className="btn">
            {t("guard.leave")}
          </button>
          <button ref={stay} type="button" onClick={() => setAsking(false)} className="btn btn-primary">
            {t("guard.stay")}
          </button>
        </div>
      </div>
    </div>
  );
}
