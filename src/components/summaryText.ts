import type { Result } from "./types";

/** Plain text for pasting into WhatsApp: action card, summary and checklist. */
export function summaryText(r: Result, done: Record<number, boolean>): string {
  const a = r.action_card;
  const lines = [
    `*${r.document_type}*`,
    "",
    `DO: ${a.what || "The document doesn't say"}`,
    `BY WHEN: ${a.by_when || "The document doesn't say"}`,
    `HOW MUCH: ${a.how_much || "The document doesn't say"}`,
    "",
    "In short:",
    r.plain_summary,
  ];
  if (r.actions.length > 0) {
    lines.push("", "Checklist:");
    r.actions.forEach((s, i) => lines.push(`${done[i] ? "[x]" : "[ ]"} ${s.step}${s.by_when ? ` (${s.by_when})` : ""}`));
  }
  lines.push("", "Explained by PlainPaper. Not legal, financial or medical advice.");
  return lines.join("\n");
}
