import test from "node:test";
import assert from "node:assert/strict";
import {
  relationshipDuration,
  localInstant,
  countdownParts,
} from "../src/lib/time.mjs";

test("relationship duration uses calendar months and Casablanca time", () => {
  assert.deepEqual(
    relationshipDuration(new Date("2023-12-07T00:00:00+01:00")),
    [0, 0, 0, 0, 0, 0],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2026-12-06T12:34:56+01:00")),
    [2, 11, 29, 12, 34, 56],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2026-12-07T00:00:00+01:00")),
    [3, 0, 0, 0, 0, 0],
  );
});
test("calendar counter handles leap years and Ramadan offsets", () => {
  assert.deepEqual(
    relationshipDuration(new Date("2024-02-29T00:00:00+01:00")),
    [0, 2, 22, 0, 0, 0],
  );
  assert.deepEqual(
    relationshipDuration(new Date("2024-03-20T12:00:00Z")),
    [0, 3, 13, 12, 0, 0],
  );
});
test("anniversary countdown reaches zero at Casablanca midnight", () => {
  const target = "2026-12-07T00:00:00+01:00";
  assert.equal(Date.parse(target), localInstant(2026, 12, 7));
  assert.deepEqual(
    countdownParts(target, Date.parse(target) - 1000),
    [0, 0, 0, 1],
  );
  assert.deepEqual(
    countdownParts(target, Date.parse(target) + 1000),
    [0, 0, 0, 0],
  );
});
