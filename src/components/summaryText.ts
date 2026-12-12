import type { Key } from "@/lib/i18n";
import type { Result } from "./types";

/** Plain text for pasting into WhatsApp: key points, summary and checklist. */
export function summaryText(r: Result, done: Record<number, boolean>, t: (key: Key) => string): string {
  const lines = [`*${r.document_type}*`, ""];
  for (const c of r.key_cards ?? []) lines.push(`${c.label.toUpperCase()}: ${c.value}${c.note ? ` (${c.note})` : ""}`);
  if ((r.key_cards ?? []).length > 0) lines.push("");
  lines.push(t("copy.short"), r.plain_summary);
  if (r.actions.length > 0) {
    lines.push("", t("copy.checklist"));
    r.actions.forEach((s, i) => lines.push(`${done[i] ? "[x]" : "[ ]"} ${s.step}${s.by_when ? ` (${s.by_when})` : ""}`));
  }
  lines.push("", t("copy.footer"));
  return lines.join("\n");
}
