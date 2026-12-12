// What to hunt for in a rent document. Data only.
import type { Rubric } from "./types.ts";

export const rent: Rubric = {
  summaryFocus: "Name the rent, the deposit, the lock-in or notice period, and the biggest way the reader could lose money.",
  topics: [
    { id: "deposit-refund", title: "Deposit refund", level: "high", stated: /(refund|return|repay)\w*[^.]{0,90}\b(within|\d+\s*(days|working days|weeks|months))\b/i,
      hunt: "When and how the security deposit is returned, and what may be deducted from it.", why: "Without a date, the landlord can hold your money for a long time.",
      gap: { item: "When the deposit is returned", why: "Without a date, the landlord can keep your deposit for a long time.",
        question: "Within how many days after I leave will you return my security deposit?", alias: /deposit.*(return|refund|back)|(return|refund).*deposit/i } },
    { id: "late-fee", title: "Fine for late rent", level: "high", stated: /late (fee|fine|payment|charge|rent)|interest (on|for) (delay|late|overdue)|(fine|penalty|charge) for (late|delay)/i,
      hunt: "Any fine or interest for paying rent late.", why: "You cannot tell what a late payment will cost you.",
      gap: { item: "Fine for paying rent late", why: "You cannot tell what a late payment will cost you.",
        question: "Is there a late fee or fine if my rent is paid after the due date?", alias: /late.*(fee|fine|rent|payment)|(fee|fine).*late/i } },
    { id: "forfeit", title: "Deposit forfeited or deducted", level: "high", hunt: "Cases where the deposit is lost or reduced (leaving in the lock-in period, damage at the owner's discretion, unpaid bills).", why: "A large part of the deposit can be lost on the owner's say." },
    { id: "lock-in", title: "Lock-in and notice", level: "high", hunt: "The lock-in period, the notice each side must give, and any difference between the two sides.", why: "Leaving early costs money, while the owner may leave you with little time." },
    { id: "increase", title: "Rent increase and auto-renewal", level: "high", hunt: "Automatic renewal, rent increases (how much, how often, with what notice).", why: "Rent can rise on its own." },
    { id: "entry", title: "Owner entry and eviction", level: "high", hunt: "Owner's right to enter or to end the agreement quickly.", why: "Short notice to leave or entry without notice." },
    { id: "repairs", title: "Repairs and charges", level: "check", hunt: "Who pays repairs, maintenance and utility bills.", why: "Hidden running costs." },
    { id: "use", title: "Rules on use and sub-letting", level: "check", hunt: "Limits on guests, sub-letting, pets or use of the home.", why: "A breach can end the agreement." },
  ],
};
