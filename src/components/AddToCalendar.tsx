"use client";

import { buildIcs } from "@/lib/ics";
import Icon from "./Icon";
import { useT } from "./LangProvider";

/** Shows a download button only when the date text is an unambiguous date. */
export default function AddToCalendar({ title, dateText }: { title: string; dateText: string }) {
  const t = useT();
  const ics = buildIcs(title, dateText);
  if (!ics) return null;

  function download() {
    const url = URL.createObjectURL(new Blob([ics as string], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "reminder.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      className="no-print inline-flex min-h-12 items-center gap-2 rounded-xl border border-brand bg-card px-4 text-sm font-bold text-brand-dark hover:bg-brand-soft"
    >
      <Icon name="calendar" size={18} /> {t("cal.add")}
    </button>
  );
}
