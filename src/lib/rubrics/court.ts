// What to hunt for in a court document. Data only.
import type { Rubric } from "./types.ts";

export const court: Rubric = {
  summaryFocus: "Name what the court wants the reader to do, the date they must appear or reply by, and what happens if they do not.",
  topics: [
    { id: "appearance", title: "Where and when to appear", level: "high", hunt: "The court, room, date and time to appear, in person or by lawyer.", why: "Missing the date has serious results." },
    { id: "reply-deadline", title: "Time to reply, and the hard limit", level: "high", hunt: "The days to file a reply or written statement, any extension and the final limit after which the right is lost.", why: "After the hard limit the defence is lost." },
    { id: "absence", title: "What happens if you do not appear", level: "high", hunt: "Judgment in your absence, decree, contempt, warrant or arrest.", why: "The case can be decided against you without your side." },
    { id: "claim", title: "What is claimed", level: "high", hunt: "The amount claimed, interest rate and costs.", why: "The amount can grow with interest and costs." },
    { id: "interim", title: "Orders before the final decision", level: "high", hunt: "Requests to freeze bank accounts, attach property or stop an act.", why: "Money or property can be frozen early." },
    { id: "documents", title: "Documents you must bring", level: "check", hunt: "Documents to file with the reply and the effect of not filing.", why: "Late documents may not be accepted." },
    { id: "settlement", title: "Mediation and settlement", level: "check", hunt: "Referral to mediation and binding effect.", why: "A settlement is binding." },
    { id: "help", title: "Legal help", level: "check", stated: /legal aid|advocate|lawyer|counsel/i, hunt: "Mention of a lawyer or legal aid.", why: "The reader may not know they can get a lawyer or free legal aid.",
      gap: { item: "Legal help", why: "You may not know you can get a lawyer, or free legal aid.",
        question: "Where can I get legal aid, and can someone appear for me?", alias: /legal aid|lawyer|advocate|counsel/i } },
  ],
};
