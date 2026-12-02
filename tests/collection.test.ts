import assert from "node:assert/strict";
import test from "node:test";
import { isCollectionSlotAvailable, parseUkLocalDateTime } from "../lib/collection";

test("converts UK winter local times to UTC", () => {
  assert.equal(parseUkLocalDateTime("2026-01-15T12:30")?.toISOString(), "2026-01-15T12:30:00.000Z");
});

test("converts UK summer local times to UTC", () => {
  assert.equal(parseUkLocalDateTime("2026-07-15T12:30")?.toISOString(), "2026-07-15T11:30:00.000Z");
});

test("rejects a non-existent UK clock time during the spring DST change", () => {
  assert.equal(parseUkLocalDateTime("2026-03-29T01:30"), null);
});

test("rejects malformed collection cut-off values", () => {
  assert.equal(parseUkLocalDateTime("15/07/2026 12:30"), null);
  assert.equal(parseUkLocalDateTime("2026-02-30T12:30"), null);
});

test("a slot is available while active, in date, before cut-off and below capacity", () => {
  const now = new Date("2026-12-02T12:00:00.000Z");
  assert.equal(isCollectionSlotAvailable({
    date: new Date("2026-12-03T00:00:00.000Z"),
    isActive: true,
    capacity: 10,
    bookedCount: 9,
    cutoffAt: new Date("2026-12-02T18:00:00.000Z"),
  }, now), true);
});

test("a full, inactive, expired or past-date slot is unavailable", () => {
  const now = new Date("2026-12-02T12:00:00.000Z");
  const base = {
    date: new Date("2026-12-03T00:00:00.000Z"),
    isActive: true,
    capacity: 10,
    bookedCount: 9,
    cutoffAt: null,
  };
  assert.equal(isCollectionSlotAvailable({ ...base, bookedCount: 10 }, now), false);
  assert.equal(isCollectionSlotAvailable({ ...base, isActive: false }, now), false);
  assert.equal(isCollectionSlotAvailable({ ...base, cutoffAt: new Date("2026-12-02T11:59:59.000Z") }, now), false);
  assert.equal(isCollectionSlotAvailable({ ...base, date: new Date("2026-12-01T00:00:00.000Z") }, now), false);
});
