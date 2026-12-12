import test from "node:test";
import assert from "node:assert/strict";
import { markChecked, mergeRawDetails } from "./details.ts";

const doc = `The Tenant shall pay rent of Rs 18,500 per month on or before the 5th day of each month.
The security deposit is Rs 37,000. The Landlord shall return it within 30 days of vacant possession.`;

test("markChecked flags real quotes and rejects invented ones", () => {
  const d = markChecked(
    {
      key_facts: [
        { label: "Deposit", value: "Rs 37,000", quote: "The security deposit is Rs 37,000." },
        { label: "Fake", value: "x", quote: "The tenant may keep a pet dog at no cost" },
      ],
    },
    doc,
  );
  assert.deepEqual(d.key_facts.map((f) => f.checked), [true, false]);
});

test("an amount whose number is not in its quote is not checked", () => {
  const d = markChecked(
    { amounts: [{ label: "Rent", value: "Rs 19,500 per month", consequence: "", quote: "rent of Rs 18,500 per month" }] },
    doc,
  );
  assert.equal(d.amounts[0].checked, false);
});

test("obligations default to other side, empty items are dropped, lists are capped", () => {
  const many = Array.from({ length: 12 }, () => ({ who: "you" as const, what: "Pay rent", by_when: "5th", quote: "on or before the 5th day of each month" }));
  const d = markChecked({ obligations: [...many, { what: "" }], says_vs_means: [{ quote: "", plain_meaning: "x" }] }, doc);
  assert.equal(d.obligations.length, 10);
  assert.equal(d.says_vs_means.length, 0);
  assert.equal(markChecked({ obligations: [{ what: "Return deposit", quote: "return it within 30 days" }] }, doc).obligations[0].who, "other side");
});

test("missing lists become empty lists", () => {
  assert.deepEqual(markChecked({}, doc), { key_facts: [], amounts: [], obligations: [], says_vs_means: [] });
});

test("details from several windows are joined and repeats dropped", () => {
  const a = { amounts: [{ label: "Room rent cap", value: "Rs 10,000 per day", quote: "q1" }], key_facts: [{ label: "Plan", value: "Family Care Plus", quote: "q2" }] };
  const b = { amounts: [{ label: "Room rent cap", value: "Rs 10,000 per day", quote: "q1" }, { label: "Cataract limit", value: "Rs 30,000 per eye", quote: "q3" }] };
  const m = mergeRawDetails([a, b]);
  assert.equal(m.amounts?.length, 2);
  assert.equal(m.key_facts?.length, 1);
});
