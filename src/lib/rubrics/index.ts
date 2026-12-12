// Per-kind checklists: what a smart advocate hunts for, by kind of document.
//
// A generic "explain this simply" prompt summarises the opening pages and drops the dense clauses that
// actually hurt people (exclusions, waiting periods, sub-limits, bonds, penal interest). So the engine first
// decides what kind of document it is reading, then gives the model that kind's checklist, topic by topic.
// The same checklist drives the "document does NOT say" gaps, by text search.
import { court } from "./court.ts";
import { employment } from "./employment.ts";
import { general } from "./general.ts";
import { insurance } from "./insurance.ts";
import { loan } from "./loan.ts";
import { rent } from "./rent.ts";
import { school } from "./school.ts";
import type { DocKind, Rubric } from "./types.ts";

export { detectKind } from "./detect.ts";
export { KIND_LABEL } from "./types.ts";
export type { DocKind, Rubric, Topic } from "./types.ts";

const BY_KIND: Record<Exclude<DocKind, "other">, Rubric> = { insurance, rent, school, loan, employment, court };

export function rubricFor(kind: DocKind): Rubric {
  return kind === "other" ? general : BY_KIND[kind];
}

/** The checklist as the model reads it. */
export function checklistText(kind: DocKind): string {
  return rubricFor(kind)
    .topics.map((t) => `- [${t.id}] ${t.title} (usually ${t.level}). Look for: ${t.hunt} Why it matters: ${t.why}`)
    .join("\n");
}

/** Position of each topic in its checklist, used to order merged results. */
export function topicOrder(kind: DocKind): Map<string, number> {
  return new Map(rubricFor(kind).topics.map((t, i) => [t.id, i]));
}
