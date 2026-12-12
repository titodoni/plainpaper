import test from "node:test";
import assert from "node:assert/strict";
import { mergeWatchOuts } from "./merge.ts";

const order = new Map([["waiting-periods", 0], ["room-rent", 1], ["exclusions", 4]]);
const w = (topic: string, level: string, title: string, quote: string, checked = true) => ({ topic, level, title, quote, checked });

test("the same clause seen in two windows is shown once", () => {
  const a = [w("room-rent", "high", "Room rent capped at Rs 10,000", "Room rent is payable up to 1 percent of the sum insured per day")];
  const b = [w("room-rent", "high", "Room rent limit", "Room rent is payable up to 1 percent of the sum insured per day")];
  assert.equal(mergeWatchOuts([a, b], order).length, 1);
});

test("high comes before check, then checklist order", () => {
  const out = mergeWatchOuts(
    [[w("exclusions", "check", "Exclusion A", "quote a is long enough here"), w("room-rent", "high", "Room rent cap", "quote b is long enough here"), w("waiting-periods", "high", "Waiting period", "quote c is long enough here")]],
    order,
  );
  assert.deepEqual(out.map((x) => x.topic), ["waiting-periods", "room-rent", "exclusions"]);
});

test("a topic keeps at most four items and the list is capped", () => {
  const many = Array.from({ length: 6 }, (_, i) => w("exclusions", "high", `Exclusion number ${i} here`, `exclusion clause number ${i} is quoted here`));
  assert.equal(mergeWatchOuts([many], order).length, 4);
  const spread = Array.from({ length: 20 }, (_, i) => w(`t${i}`, "high", `Different term ${i} title`, `different clause quote ${i} is here`));
  assert.equal(mergeWatchOuts([spread], order, 12).length, 12);
});

test("when the list is cut, every topic gets an item before any topic gets a second one", () => {
  const early = Array.from({ length: 4 }, (_, i) => w("waiting-periods", "high", `Waiting period number ${i}`, `waiting clause number ${i} is quoted here`));
  const late = [w("exclusions", "high", "Exclusion of obesity treatment", "the company will not pay for obesity treatment")];
  const out = mergeWatchOuts([[...early, ...late]], order, 3);
  assert.ok(out.some((x) => x.topic === "exclusions"), "the late topic is not crowded out");
  assert.equal(out.length, 3);
});

test("a verified quote wins over an unverified one at the same rank", () => {
  const out = mergeWatchOuts([[w("room-rent", "high", "Unverified one here", "first quote text here ok", false), w("room-rent", "high", "Verified one here", "second quote text here ok", true)]], order);
  assert.equal(out[0].title, "Verified one here");
});
