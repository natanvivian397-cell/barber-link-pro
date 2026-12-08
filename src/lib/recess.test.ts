import { test } from "node:test";
import assert from "node:assert/strict";
import { RECESS_DATES, RECESS_RETURN, isBarberRecess, scheduleForDate } from "./recess";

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
test("an unmarked recess-period date overrides a weekly closed day", () => {
  const closedMonday = { weekday: 1, is_open: false, morning_start: "09:00", morning_end: "12:00", afternoon_start: "13:00", afternoon_end: "18:00", slot_min: 30 };
  assert.equal(scheduleForDate(closedMonday, "2026-12-21", [])?.is_open, true);
  assert.equal(scheduleForDate(closedMonday, "2026-12-21", ["2026-12-21"])?.is_open, false);
  assert.equal(scheduleForDate(closedMonday, "2027-01-04", [])?.is_open, false);
});
test("return date is January 3 and is not a selectable recess date", () => {
  assert.equal(RECESS_RETURN, "2027-01-03");
  assert.equal(isBarberRecess(RECESS_RETURN, RECESS_DATES), false);
});test("Monday December 21 uses 08:00-11:30 and 14:00-19:00", () => {
  const d = scheduleForDate({ weekday: 1, is_open: false, morning_start: "09:00", morning_end: "12:00", afternoon_start: "13:00", afternoon_end: "18:00", slot_min: 30 }, "2026-12-21", []);
  assert.deepEqual([d?.morning_start, d?.morning_end, d?.afternoon_start, d?.afternoon_end], ["08:00", "11:30", "14:00", "19:00"]);
});
