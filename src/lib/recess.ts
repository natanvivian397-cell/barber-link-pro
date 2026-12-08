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
    const open = !isBarberRecess(date, recessDates);
    // Segunda 21/12/2026: horário especial.
    if (date === "2026-12-21") return { ...day, is_open: open, morning_start: "08:00", morning_end: "11:30", afternoon_start: "14:00", afternoon_end: "19:00" };
    return { ...day, is_open: open };
  }
  return day;
}