// What to hunt for in a loan document. Data only.
import type { Rubric } from "./types.ts";

export const loan: Rubric = {
  summaryFocus: "Name the amount, the EMI and the term, and the one or two charges or conditions that make the loan cost more than it looks.",
  topics: [
    { id: "rate", title: "Interest rate and who can change it", level: "high", hunt: "Whether the rate is fixed or floating, the lender's right to change the rate or spread, and whether a rise changes the EMI or the number of EMIs.", why: "The cost of the loan can rise without the reader agreeing." },
    { id: "fees", title: "Fees and add-ons", level: "high", hunt: "Processing fee, taxes, and insurance or other products added to the loan amount so that interest is charged on them.", why: "The reader receives less than the loan amount and pays interest on the fees." },
    { id: "penal", title: "Late payment and bounce charges", level: "high", hunt: "Penal interest, late fees and charges for a returned cheque or failed auto-debit.", why: "A missed EMI can cost much more than the EMI." },
    { id: "default", title: "Default and calling in the whole loan", level: "high", hunt: "What lets the lender demand the whole loan at once (missed EMIs, any breach), and whether notice is given.", why: "A short delay can make the whole balance due." },
    { id: "prepayment", title: "Prepayment and foreclosure", level: "high", hunt: "Lock-in before prepayment, charges, minimum part-payment amounts.", why: "Paying the loan off early can cost extra." },
    { id: "guarantor", title: "Guarantor and security", level: "high", hunt: "Who else is liable (guarantor), for how long, and what happens on death, plus any collateral or lien.", why: "Family or property can be pulled in." },
    { id: "reporting", title: "Credit reporting and data sharing", level: "check", hunt: "Reporting to credit bureaus and sharing of data.", why: "A delay can hurt the credit score." },
    { id: "set-off", title: "Set-off against other accounts", level: "high", hunt: "The lender's right to take money from other accounts.", why: "Money can be taken from other accounts." },
    { id: "costs", title: "Costs and arbitration", level: "check", hunt: "Legal and collection costs on the borrower, arbitrator appointed by the lender.", why: "Disputes are decided on the lender's terms." },
    { id: "total-cost", title: "Total cost of the loan", level: "check", stated: /annual percentage rate|\bAPR\b|total (amount )?(repayable|payable|interest)|cost of (credit|the loan)/i,
      hunt: "The yearly percentage rate and the total repaid.", why: "The reader cannot compare this loan with another.",
      gap: { item: "Total cost of the loan", why: "Without the total repayable and the yearly rate you cannot compare this loan with another.",
        question: "What is the total amount I will repay over the whole tenure, and the annual percentage rate including all fees?", alias: /total|apr|annual percentage|cost of (credit|the loan)/i } },
    { id: "cooling-off", title: "Changing your mind", level: "check", stated: /cooling[- ]off|look-?up period|cancel (the )?loan/i,
      hunt: "A period to cancel the loan after taking it.", why: "You may be stuck with the loan and fees.",
      gap: { item: "A cooling-off period to cancel", why: "You may be stuck with the loan and fees if you change your mind.",
        question: "Can I cancel the loan within a few days of receiving it, and what will it cost?", alias: /cooling|cancel|look-?up/i } },
    { id: "grievance", title: "How to complain", level: "check", stated: /grievance|complain|ombudsman|nodal/i, hunt: "Where to complain.", why: "No route to complain.",
      gap: { item: "How to complain about the lender", why: "You would not know where to go if you are charged wrongly.",
        question: "Who do I contact, and what is the next step, if I have a complaint about charges?", alias: /complain|grievance|ombudsman/i } },
  ],
};
