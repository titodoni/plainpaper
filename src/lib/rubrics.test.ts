import test from "node:test";
import assert from "node:assert/strict";
import { detectKind, rubricFor, checklistText, topicOrder } from "./rubrics/index.ts";
import { fixture, sample } from "./fixture-text.ts";

test("every kind of sample and fixture is recognised", () => {
  assert.equal(detectKind(sample("rent-agreement")), "rent");
  assert.equal(detectKind(sample("school-fee-circular")), "school");
  assert.equal(detectKind(sample("health-insurance-excerpt")), "insurance");
  assert.equal(detectKind(fixture("health-insurance-booklet")), "insurance");
  assert.equal(detectKind(fixture("health-insurance-long")), "insurance");
  assert.equal(detectKind(fixture("employment-contract")), "employment");
  assert.equal(detectKind(fixture("personal-loan-agreement")), "loan");
  assert.equal(detectKind(fixture("court-summons")), "court");
});

test("'room rent' in an insurance policy does not make it a rental agreement", () => {
  const t = "Room rent is capped. Room rent limit applies. Room rent, ICU rent. Premium due. The insurer pays. Sum insured is shared. Each insured person has a waiting period. Co-payment applies.";
  assert.equal(detectKind(t), "insurance");
});

test("a plain notice is 'other'", () => {
  assert.equal(detectKind("Please note that the office will be closed on Monday for the festival."), "other");
});

test("topic ids are unique inside a kind and every gap topic can be searched", () => {
  for (const kind of ["insurance", "rent", "school", "loan", "employment", "court", "other"] as const) {
    const topics = rubricFor(kind).topics;
    const ids = topics.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length, `${kind}: duplicate topic id`);
    for (const t of topics) if (t.gap) assert.ok(t.stated, `${kind}/${t.id}: a gap needs a text search`);
    assert.equal(topicOrder(kind).size, topics.length);
  }
});

test("the insurance checklist names the dense clauses an ordinary reader misses", () => {
  const list = checklistText("insurance");
  for (const word of ["Waiting periods", "Room rent", "Sub-limits", "Co-payment", "Exclusions", "Non-payable", "Renewal"]) {
    assert.match(list, new RegExp(word, "i"));
  }
});
