import test from "node:test";
import assert from "node:assert/strict";
import { detectKind, missingItems } from "./gaps.ts";
import { fixture, sample } from "./fixture-text.ts";

test("sample documents are recognised", () => {
  assert.equal(detectKind(sample("rent-agreement")), "rent");
  assert.equal(detectKind(sample("school-fee-circular")), "school");
  assert.equal(detectKind(sample("health-insurance-excerpt")), "insurance");
});

test("rent sample: deposit refund time and late fee are missing", () => {
  const ids = missingItems(sample("rent-agreement")).missing.map((m) => m.id);
  assert.deepEqual(ids.sort(), ["deposit-refund", "late-fee"]);
});

test("school sample: no complaint contact", () => {
  const ids = missingItems(sample("school-fee-circular")).missing.map((m) => m.id);
  assert.deepEqual(ids, ["grievance"]);
});

test("insurance sample: lapse and complaint route are missing", () => {
  const ids = missingItems(sample("health-insurance-excerpt")).missing.map((m) => m.id);
  assert.deepEqual(ids.sort(), ["disputes", "renewal"]);
});

test("a rent text that states the refund time and late fee is not flagged", () => {
  const t =
    "The Licensor shall refund the security deposit within 30 days of vacating. A late fee of Rs 100 per day applies. Licensee Licensor tenant rent rent deposit";
  assert.deepEqual(missingItems(t).missing, []);
});

test("booklet: the complaint route to the Insurance Ombudsman is missing, even though an internal grievance officer is named", () => {
  const ids = missingItems(fixture("health-insurance-booklet")).missing.map((m) => m.id);
  assert.ok(ids.includes("disputes"));
});

test("loan: total cost, cooling-off and complaint route are missing", () => {
  const ids = missingItems(fixture("personal-loan-agreement")).missing.map((m) => m.id);
  assert.deepEqual(ids.sort(), ["cooling-off", "grievance", "total-cost"]);
});

test("employment: benefits are not stated", () => {
  const ids = missingItems(fixture("employment-contract")).missing.map((m) => m.id);
  assert.deepEqual(ids, ["benefits"]);
});
