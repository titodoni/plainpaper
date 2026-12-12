// What to hunt for in a school document. Data only.
import type { Rubric } from "./types.ts";

export const school: Rubric = {
  summaryFocus: "Name the amounts, the due dates and the penalty for paying late.",
  topics: [
    { id: "late-fine", title: "Late fine", level: "high", hunt: "Any daily or fixed fine for late payment.", why: "Fines grow every day." },
    { id: "removal", title: "Name struck off or exams blocked", level: "high", hunt: "Consequences of non-payment: name removed, no exams or hall ticket.", why: "The child may be stopped from school or exams." },
    { id: "extra-charges", title: "Other charges", level: "check", hunt: "Development fund, transport, activity or other charges outside the main fee.", why: "The total is higher than the headline fee." },
    { id: "revision", title: "Right to change the fee", level: "check", hunt: "The school's right to revise fees.", why: "Fees may rise during the year." },
    { id: "concession", title: "Concessions", level: "check", hunt: "Conditions to get or keep a concession.", why: "A missed condition cancels the benefit." },
    { id: "withdrawal", title: "Withdrawal and refund", level: "high", hunt: "What is refunded if the child leaves.", why: "Fees paid may not come back." },
    { id: "grievance", title: "Who to contact", level: "check", stated: /grievance|complain|helpline|help desk|helpdesk|accounts? (office|department)|contact (the )?(school|office|principal|accountant)/i,
      hunt: "Who to contact about a wrong fee.", why: "You would not know where to go.",
      gap: { item: "Who to contact with a complaint", why: "You do not know who to approach if the fee or a charge looks wrong.",
        question: "Who should I contact if I have a problem or a complaint about the fees?", alias: /complain|grievance|contact|who to (ask|approach)/i } },
  ],
};
