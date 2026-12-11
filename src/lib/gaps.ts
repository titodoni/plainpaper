// Things a document of a given kind normally states. The check is plain text search,
// so "the document doesn't say" never depends on the model remembering to look.

export type DocKind = "rent" | "school" | "insurance" | "other";

type Expected = {
  id: string;
  item: string;
  why: string;
  question: string;
  /** If any of these matches the document, the item IS stated. */
  stated: RegExp[];
  /** Words used to see whether the model already reported this gap in its own words. */
  alias: RegExp;
};

const EXPECTED: Record<Exclude<DocKind, "other">, Expected[]> = {
  rent: [
    {
      id: "deposit-refund-time",
      item: "When the deposit is returned",
      why: "Without a date, the landlord can keep your deposit for a long time.",
      question: "Within how many days after I leave will you return my security deposit?",
      stated: [/(refund|return|repay)\w*[^.]{0,90}\b(within|\d+\s*(days|working days|weeks|months))\b/i],
      alias: /deposit.*(return|refund|back)|(return|refund).*deposit/i,
    },
    {
      id: "late-rent-fee",
      item: "Fine for paying rent late",
      why: "You cannot tell what a late payment will cost you.",
      question: "Is there a late fee or fine if my rent is paid after the due date?",
      stated: [/late (fee|fine|payment|charge|rent)|interest (on|for) (delay|late|overdue)|(fine|penalty|charge) for (late|delay)/i],
      alias: /late.*(fee|fine|rent|payment)|(fee|fine).*late/i,
    },
  ],
  school: [
    {
      id: "grievance-contact",
      item: "Who to contact with a complaint",
      why: "You do not know who to approach if the fee or a charge looks wrong.",
      question: "Who should I contact if I have a problem or a complaint about the fees?",
      stated: [/grievance|complain|helpline|help desk|helpdesk|accounts? (office|department)|contact (the )?(school|office|principal|accountant)/i],
      alias: /complain|grievance|contact|who to (ask|approach)/i,
    },
  ],
  insurance: [
    {
      id: "late-premium-lapse",
      item: "What happens if the premium is paid very late",
      why: "You could lose cover without knowing it.",
      question: "What happens to my policy if I pay the renewal premium after the grace period?",
      stated: [/laps(e|ed|es)|revive|revival|reinstat|policy (will|shall) (cease|terminate|expire)/i],
      alias: /(premium|renewal).*(late|grace|lapse)|lapse|grace/i,
    },
    {
      id: "complaint-ombudsman",
      item: "How to complain",
      why: "You would not know where to go if a claim is refused.",
      question: "Where can I complain if my claim is rejected or delayed?",
      stated: [/ombudsman|grievance|complain/i],
      alias: /complain|ombudsman|grievance/i,
    },
  ],
};

export function detectKind(text: string): DocKind {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const score: Record<Exclude<DocKind, "other">, number> = {
    rent: count(/licen[cs]or|licen[cs]ee|landlord|tenant|security deposit|rent\b/gi),
    school: count(/\bschool\b|\bterm \d|tuition|academic session|parents?\b/gi),
    insurance: count(/sum insured|insurer|premium|policy ?holder|insured person|hospitali[sz]ation/gi),
  };
  const [kind, best] = (Object.entries(score) as [Exclude<DocKind, "other">, number][]).sort((a, b) => b[1] - a[1])[0];
  return best >= 5 ? kind : "other";
}

export type MissingItem = { id: string; item: string; why_it_matters: string; question: string; alias: RegExp };

/** Expected items that the document really does not state. */
export function missingItems(text: string): { kind: DocKind; missing: MissingItem[] } {
  const kind = detectKind(text);
  if (kind === "other") return { kind, missing: [] };
  const missing = EXPECTED[kind]
    .filter((e) => !e.stated.some((re) => re.test(text)))
    .map(({ id, item, why, question, alias }) => ({ id, item, why_it_matters: why, question, alias }));
  return { kind, missing };
}

/** Extra instruction for the risk prompt: items confirmed missing by text search. */
export function missingPromptNote(missing: MissingItem[]): string {
  if (missing.length === 0) return "";
  const lines = missing.map((m) => `- ${m.item} (ask: "${m.question}")`).join("\n");
  return `\n\nCONFIRMED BY SEARCH: the document does NOT say the following. Include every one of them in "gaps", written in the reader's language (the question stays in English):\n${lines}`;
}
