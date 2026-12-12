// What to hunt for in a employment document. Data only.
import type { Rubric } from "./types.ts";

export const employment: Rubric = {
  summaryFocus: "Name the pay, what part of it is not guaranteed, the notice period, and the one or two clauses that restrict the employee most (bond, non-compete, repayment).",
  topics: [
    { id: "pay", title: "Fixed and variable pay", level: "high", hunt: "The split between fixed and variable pay, the conditions to get the variable pay, the employer's right to change it, and who loses it when on notice.", why: "The headline package is not what is paid every month." },
    { id: "bond", title: "Training bond and repayment", level: "high", hunt: "A minimum service period with a payment if the employee leaves early, a joining bonus to be repaid, training costs, and whether the full amount is due whatever the service completed.", why: "Leaving early can cost lakhs." },
    { id: "notice", title: "Notice period", level: "high", hunt: "Notice for each side (compare them), pay in place of notice, and what happens if notice is not served in full (salary recovered, final settlement held).", why: "A long notice for the employee and a short one for the employer, and money held back." },
    { id: "probation", title: "Probation", level: "check", hunt: "Length, extension, notice and leave in probation.", why: "Weaker protection at the start." },
    { id: "non-compete", title: "Non-compete and non-solicit", level: "high", hunt: "A ban on joining competitors or contacting clients and colleagues after leaving: duration and area.", why: "It can block the next job." },
    { id: "ip", title: "Ownership of your work and outside work", level: "high", hunt: "Who owns what the employee creates, even outside working hours, and bans on any other work.", why: "The employer may own personal projects." },
    { id: "termination", title: "Ending the job for cause", level: "high", hunt: "Instant termination without notice or pay, and who decides.", why: "A job can end suddenly with no pay in place of notice." },
    { id: "changes", title: "Changes at the employer's will", level: "check", hunt: "The employer's right to change role, location, hours, pay structure or policies.", why: "Terms may shift after you join." },
    { id: "leave", title: "Leave, hours and overtime", level: "check", hunt: "Leave that lapses or is not paid out, long hours and no overtime.", why: "Unused leave and extra hours are lost." },
    { id: "verification", title: "Offer withdrawn after checks", level: "check", hunt: "Employment that can end after joining if a check is not satisfactory.", why: "The job is not secure after joining." },
    { id: "disputes", title: "Disputes", level: "check", hunt: "Arbitrator chosen by the employer and the place of the dispute.", why: "Disputes are decided on the employer's terms." },
    { id: "benefits", title: "Provident fund, gratuity and insurance", level: "check", stated: /provident|\bPF\b|gratuity|insurance|medical|health/i,
      hunt: "Benefits the employee gets.", why: "You would not know what you are entitled to.",
      gap: { item: "Provident fund, gratuity and health cover", why: "You cannot tell which benefits come with the job.",
        question: "Will I get provident fund, gratuity and health insurance, and from which date?", alias: /provident|gratuity|insurance|health|benefit|\bPF\b/i } },
  ],
};
