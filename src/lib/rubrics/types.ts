// Shared shapes for the per-kind checklists.

export type DocKind = "insurance" | "rent" | "school" | "loan" | "employment" | "court" | "other";

export const KIND_LABEL: Record<DocKind, string> = {
  insurance: "insurance policy",
  rent: "rental or leave-and-licence agreement",
  school: "school fee notice or circular",
  loan: "loan or finance agreement",
  employment: "employment contract or offer letter",
  court: "court or legal notice",
  other: "official document or notice",
};

export type Topic = {
  /** Stable id. The model echoes it back so the same clause found on two pages is shown once. */
  id: string;
  title: string;
  /** What to look for, in words the model understands. */
  hunt: string;
  /** Why it hurts an ordinary reader. */
  why: string;
  level: "high" | "check";
  /** Only on topics with a `gap`: a text search that shows the document does answer it. */
  stated?: RegExp;
  /** Set when a document of this kind is expected to state the topic. If `stated` finds nothing, it is a gap. */
  gap?: { item: string; why: string; question: string; alias: RegExp };
};

export type Rubric = {
  /** One sentence for the summary: the limits that most often surprise a reader of this kind of document. */
  summaryFocus: string;
  topics: Topic[];
};
