"use client";

import Icon from "./Icon";
import { useT } from "./LangProvider";

type Props = {
  documentType: string;
  pages: number;
  fromPhoto: boolean;
  fromPaste: boolean;
  getText: () => string;
  onStartOver: () => void;
};

export default function ResultHeader({ documentType, pages, fromPhoto, fromPaste, getText, onStartOver }: Props) {
  const t = useT();

  /** Opens WhatsApp with the summary ready to send. On a phone this opens the app. */
  function sendOnWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(getText())}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="sticky top-0 z-20 flex-none border-b border-line bg-card/95 px-4 py-2 backdrop-blur lg:static">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-bold leading-snug">{documentType}</p>
          <p className="text-sm text-muted">
            {fromPaste ? t("doc.pasted") : pages === 1 ? t("doc.page1") : t("doc.pageN", { n: pages })}
            {fromPhoto && ` · ${t("doc.fromPhoto")}`}
          </p>
        </div>
        <button
          type="button"
          onClick={sendOnWhatsApp}
          aria-label={t("res.whatsapp")}
          className="no-print inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 font-semibold hover:border-brand"
        >
          <Icon name="send" /> <span className="hidden sm:inline">{t("res.whatsapp")}</span>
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
    </div>
  );
}
