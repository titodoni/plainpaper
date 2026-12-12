export type Checked = { checked: boolean; quote?: string };

export type CardKind = "action" | "deadline" | "money" | "outcome" | "limit" | "risk" | "benefit" | "contact";

export type KeyCard = Checked & { kind: CardKind; label: string; value: string; note?: string };

export type Result = {
  document_type: string;
  plain_summary: string;
  key_cards: KeyCard[];
  deadlines: (Checked & { what: string; date: string; consequence?: string })[];
  actions: (Checked & { step: string; by_when?: string })[];
  pages: number;
  lang: string;
  kind?: string;
};

export type WatchOut = {
  level: "high" | "check";
  title?: string;
  why_it_matters?: string;
  quote?: string;
  checked: boolean;
};

export type Gap = { item?: string; why_it_matters?: string; question?: string };

export type Risks = { watch_outs: WatchOut[]; gaps: Gap[]; kind?: string; /** Some pages could not be checked. */ incomplete?: boolean };

export const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "id", label: "Bahasa Indonesia" },
] as const;

export type LangCode = (typeof LANGS)[number]["code"];

/** Add a sample here and it shows up as a button on the home screen. `key` names its words in the dictionary (sample.<key>). */
export const SAMPLES = [
  { key: "rent", file: "/samples/rent-agreement.pdf" },
  { key: "school", file: "/samples/school-fee-circular.pdf" },
  { key: "insurance", file: "/samples/health-insurance-excerpt.pdf" },
] as const;
