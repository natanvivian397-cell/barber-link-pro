import { test } from "node:test";
import assert from "node:assert/strict";
import { RECESS_DATES, RECESS_RETURN, isBarberRecess } from "./recess";

test("December 20 through 31 includes all 12 selectable dates", () => {
  assert.equal(RECESS_DATES.length, 12);
  assert.equal(RECESS_DATES[0], "2026-12-20");
  assert.equal(RECESS_DATES[11], "2026-12-31");
});
test("only the selected barber's selected dates are recess", () => {
  assert.equal(isBarberRecess("2026-12-20", ["2026-12-20"]), true);
  assert.equal(isBarberRecess("2026-12-21", ["2026-12-20"]), false);
  assert.equal(isBarberRecess("2026-12-20", []), false);
});
test("return date is January 3 and is not a selectable recess date", () => {
  assert.equal(RECESS_RETURN, "2027-01-03");
  assert.equal(isBarberRecess(RECESS_RETURN, RECESS_DATES), false);
});