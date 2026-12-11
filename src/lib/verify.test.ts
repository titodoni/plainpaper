import test from "node:test";
import assert from "node:assert/strict";
import { quoteInSource, valueMatchesQuote, checkItem } from "./verify.ts";

const doc = `The Tenant shall pay rent of Rs 18,500 per month on or before the 5th
day of each calendar month. The security deposit is Rs 37,000 and will be re-
funded after vacant possession.`;

test("exact quote with different spacing and case is accepted", () => {
  assert.equal(quoteInSource("the tenant shall pay rent of Rs 18,500 per month", doc), true);
});

test("quote broken by a hyphenated line end is accepted", () => {
  assert.equal(quoteInSource("will be refunded after vacant possession", doc), true);
});

test("a fabricated quote is rejected", () => {
  assert.equal(quoteInSource("The Tenant shall pay a late fee of Rs 500 per day", doc), false);
});

test("numbers are compared without commas", () => {
  assert.equal(valueMatchesQuote("18500", "rent of Rs 18,500 per month"), true);
  assert.equal(valueMatchesQuote("19500", "rent of Rs 18,500 per month"), false);
});

test("an item with a fake quote is flagged unchecked", () => {
  const item = checkItem({ quote: "Late fee is Rs 500 per day", value: "500" }, doc);
  assert.equal(item.checked, false);
});

test("an item with a real quote and matching value is checked", () => {
  const item = checkItem({ quote: "security deposit is Rs 37,000", value: "Rs 37,000" }, doc);
  assert.equal(item.checked, true);
});
