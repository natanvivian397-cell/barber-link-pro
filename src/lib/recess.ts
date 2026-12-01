import { addDaysISO } from "./booking";

export const RECESS_START = "2026-12-20";
export const RECESS_END = "2026-12-31";
export const RECESS_RETURN = "2027-01-03";
export const RECESS_DATES = Array.from({ length: 12 }, (_, i) => addDaysISO(RECESS_START, i));

export function isBarberRecess(date: string, dates: readonly string[]) {
  return dates.includes(date);
}