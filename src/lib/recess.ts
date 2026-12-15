import { addDaysISO, type ScheduleDay } from "./booking";

export const RECESS_START = "2026-12-20";
export const RECESS_END = "2026-12-31";
export const RECESS_RETURN = "2027-01-03";
export const RECESS_DATES = Array.from({ length: 12 }, (_, i) => addDaysISO(RECESS_START, i));

export function isBarberRecess(date: string, dates: readonly string[]) {
  return dates.includes(date);
}

export function scheduleForDate(
  day: ScheduleDay | undefined,
  date: string,
  recessDates: readonly string[],
  allowJuniorHolidayOverride = false,
): ScheduleDay | undefined {
  if (!day) return undefined;
  // Durante o período de recesso, a seleção por data substitui o fechamento semanal:
  // marcado = fechado; desmarcado = usa os horários cadastrados para aquele dia da semana.
  if (allowJuniorHolidayOverride && (date === "2026-12-24" || date === "2026-12-26")) {
    const open = !isBarberRecess(date, recessDates);
    return { ...day, is_open: open };
  }
  return day;
}