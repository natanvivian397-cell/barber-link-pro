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
): ScheduleDay | undefined {
  if (!day) return undefined;
  // Durante o período de recesso, a seleção por data substitui o fechamento semanal:
  // marcado = fechado; desmarcado = usa os horários cadastrados para aquele dia da semana.
  if (date >= RECESS_START && date <= RECESS_END) {
    return { ...day, is_open: !isBarberRecess(date, recessDates) };
  }
  return day;
}