"use client";

import { useState } from "react";
import Icon from "./Icon";
import { useT } from "./LangProvider";

type Props = { documentType: string; pages: number; fromPhoto: boolean; getText: () => string; onStartOver: () => void };

export default function ResultHeader({ documentType, pages, fromPhoto, getText, onStartOver }: Props) {
  const t = useT();
  const [note, setNote] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setNote(t("res.copied"));
    } catch {
      setNote(t("res.copyFail"));
    }
    setTimeout(() => setNote(""), 4000);
  }

  return (
    <div className="sticky top-0 z-20 flex-none border-b border-line bg-card/95 px-4 py-2 backdrop-blur lg:static">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-bold leading-snug">{documentType}</p>
          <p className="text-sm text-muted">
            {pages === 1 ? t("doc.page1") : t("doc.pageN", { n: pages })}
            {fromPhoto && ` · ${t("doc.fromPhoto")}`}
          </p>
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={t("res.copy")}
          className="no-print inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 font-semibold hover:border-brand"
        >
          <Icon name="copy" /> <span className="hidden sm:inline">{t("res.copy")}</span>
        </button>
        <button
          type="button"
          onClick={onStartOver}
          aria-label={t("res.startOver")}
          className="no-print inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl border border-red/40 bg-card px-3 font-semibold text-red hover:bg-red-soft"
        >
          <Icon name="reset" /> <span className="hidden sm:inline">{t("res.startOver")}</span>
        </button>
      </div>
      <p role="status" className="text-sm font-semibold text-green empty:hidden">
        {note}
      </p>
    </div>
  );
}
