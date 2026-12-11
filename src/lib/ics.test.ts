import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIcs, daysUntil, parseDate } from "./ics.ts";

test("parses DD/MM/YYYY", () => {
  assert.deepEqual(parseDate("05/01/2026"), { y: 2026, m: 1, d: 5 });
  assert.deepEqual(parseDate(" 5-1-2026 "), { y: 2026, m: 1, d: 5 });
});

test("allows a leading on / by / on or before", () => {
  assert.deepEqual(parseDate("On or before 28/12/2026"), { y: 2026, m: 12, d: 28 });
  assert.equal(parseDate("within 15 days of 28/12/2026"), null);
});

test("parses day, month name, year", () => {
  assert.deepEqual(parseDate("5 January 2026"), { y: 2026, m: 1, d: 5 });
  assert.deepEqual(parseDate("5th Jan 2026"), { y: 2026, m: 1, d: 5 });
});

test("rejects ambiguous or impossible text", () => {
  assert.equal(parseDate("5th of every month"), null);
  assert.equal(parseDate("31/02/2026"), null);
  assert.equal(parseDate("13/13/2026"), null);
  assert.equal(parseDate("by 05/01/2026 at the latest"), null);
  assert.equal(parseDate("January 2026"), null);
  assert.equal(parseDate("05/01/26"), null);
});

test("builds an all-day event ending the next day", () => {
  const ics = buildIcs("Pay rent, Rs 18,500", "31/12/2026", new Date("2026-01-01T10:00:00Z"));
  assert.ok(ics);
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270101\r\n/);
  assert.match(ics, /SUMMARY:Pay rent\\, Rs 18\\,500\r\n/);
  assert.match(ics, /DTSTAMP:20260101T100000Z\r\n/);
});

test("returns null for an unclear date", () => {
  assert.equal(buildIcs("Pay", "next month"), null);
});

test("counts days", () => {
  assert.equal(daysUntil({ y: 2026, m: 1, d: 5 }, new Date(2025, 11, 24)), 12);
  assert.equal(daysUntil({ y: 2026, m: 1, d: 5 }, new Date(2026, 0, 6)), -1);
});
