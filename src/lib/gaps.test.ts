import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { detectKind, missingItems } from "./gaps.ts";

const sample = (name: string) =>
  readFileSync(new URL(`../../samples/${name}.html`, import.meta.url), "utf8")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&amp;/g, " ");

test("sample documents are recognised", () => {
  assert.equal(detectKind(sample("rent-agreement")), "rent");
  assert.equal(detectKind(sample("school-fee-circular")), "school");
  assert.equal(detectKind(sample("health-insurance-excerpt")), "insurance");
});

test("rent sample: deposit refund time and late fee are missing", () => {
  const ids = missingItems(sample("rent-agreement")).missing.map((m) => m.id);
  assert.deepEqual(ids.sort(), ["deposit-refund-time", "late-rent-fee"]);
});

test("school sample: no complaint contact", () => {
  const ids = missingItems(sample("school-fee-circular")).missing.map((m) => m.id);
  assert.deepEqual(ids, ["grievance-contact"]);
});

test("insurance sample: lapse and complaint route are missing", () => {
  const ids = missingItems(sample("health-insurance-excerpt")).missing.map((m) => m.id);
  assert.deepEqual(ids.sort(), ["complaint-ombudsman", "late-premium-lapse"]);
});

test("a rent text that states the refund time and late fee is not flagged", () => {
  const t =
    "The Licensor shall refund the security deposit within 30 days of vacating. A late fee of Rs 100 per day applies. Licensee Licensor tenant rent rent deposit";
  assert.deepEqual(missingItems(t).missing, []);
});
