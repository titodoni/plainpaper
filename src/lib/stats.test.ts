import test from "node:test";
import assert from "node:assert/strict";
import { riskPercentile } from "./stats.ts";

test("percentile needs enough documents", () => {
  assert.equal(riskPercentile([3, 2, 0, 0, 0, 0, 0, 0, 0], 2), null);
});

test("percentile counts documents with fewer warnings", () => {
  // 10 documents: 4 with 0 warnings, 3 with 1, 3 with 2. A document with 2 warnings beats 7 of 10.
  assert.equal(riskPercentile([4, 3, 3, 0, 0, 0, 0, 0, 0], 2), 70);
  assert.equal(riskPercentile([4, 3, 3, 0, 0, 0, 0, 0, 0], 0), 0);
});

test("8 or more warnings share the last bucket", () => {
  assert.equal(riskPercentile([0, 0, 0, 0, 0, 0, 0, 0, 10], 20), 0);
});
