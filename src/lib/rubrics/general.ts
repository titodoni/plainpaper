// For documents we cannot place in a kind: what any official notice must tell you. Data only.
import type { Rubric } from "./types.ts";

export const general: Rubric = {
  summaryFocus: "Name what the reader must do, by when, and what it costs or what happens if they do nothing.",
  topics: [
    { id: "duty", title: "What you must do", level: "high", hunt: "Each thing the reader must do, with the deadline.", why: "A missed duty has consequences." },
    { id: "money", title: "Amounts, penalties and interest", level: "high", hunt: "Every amount to pay, penalty, fine or interest, and when it grows.", why: "Costs can add up." },
    { id: "ignore", title: "What happens if you do nothing", level: "high", hunt: "The consequence of not responding or paying.", why: "Silence can be taken as agreement." },
    { id: "appeal", title: "Right to object or appeal, and the time limit", level: "high", hunt: "Whether and how the reader can object or appeal, and by when.", why: "The right is lost after a time limit." },
    { id: "contact", title: "Who to contact", level: "check", hunt: "A named office, phone, email or address, and a reference number.", why: "Needed to respond." },
    { id: "attachments", title: "Papers to attach", level: "check", hunt: "Documents to send.", why: "An incomplete reply may be rejected." },
  ],
};
