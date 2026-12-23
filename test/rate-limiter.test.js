import assert from "node:assert/strict";
import { test } from "node:test";
import { createRateLimiter } from "../lib/rate-limiter.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

function setup() {
  const clock = { time: 1_000_000 };
  const check = createRateLimiter({
    maxRequests: 5,
    windowMs: MINUTE,
    banMs: 15 * MINUTE,
    now: () => clock.time,
  });
  const allowed = (key, times) => Array.from({ length: times }, () => check(key).allowed);
  return { clock, check, allowed };
}

test("allows 5 requests a minute and bans on the 6th", () => {
  const { check, allowed } = setup();
  assert.deepEqual(allowed("a", 5), [true, true, true, true, true]);
  assert.deepEqual(check("a"), { allowed: false, retryAfterMs: 15 * MINUTE });
});

test("the ban lasts exactly 15 minutes and retrying doesn't extend it", () => {
  const { clock, check, allowed } = setup();
  allowed("a", 6);
  clock.time += 15 * MINUTE - 1;
  assert.deepEqual(check("a"), { allowed: false, retryAfterMs: 1 });
  clock.time += 1;
  assert.deepEqual(allowed("a", 5), [true, true, true, true, true]);
});

test("old requests stop counting after a minute", () => {
  const { clock, allowed } = setup();
  allowed("a", 5);
  clock.time += MINUTE;
  assert.deepEqual(allowed("a", 5), [true, true, true, true, true]);
});

test("the window slides, so a burst across two minutes is still caught", () => {
  const { clock, check, allowed } = setup();
  allowed("a", 1);
  clock.time += 50 * SECOND;
  allowed("a", 4);
  clock.time += 15 * SECOND;
  assert.equal(check("a").allowed, true);
  assert.equal(check("a").allowed, false);
});

test("clients are limited separately, and cleanup keeps active bans", () => {
  const { clock, check, allowed } = setup();
  allowed("a", 6);
  assert.equal(check("b").allowed, true);
  clock.time += 5 * MINUTE;
  assert.equal(check("b").allowed, true);
  assert.equal(check("a").allowed, false);
});
