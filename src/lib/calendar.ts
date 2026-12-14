import { formatMonthYear, shortMonth } from './dates.ts';
import type { IsoDate, Period, Schedule } from './schedule.ts';
import { periodWeeks, weekDays, type WeekDay } from './week.ts';

// Every week of the period, Monday to Sunday. Days before or after the period are 'outside'.
export function calendarWeeks(schedule: Schedule): WeekDay[][] {
  return periodWeeks(schedule).map((weekStart) => weekDays(schedule, weekStart));
}

// The selected day when the page opens: today inside the period, otherwise none.
export function initialSelectedDay(schedule: Schedule, today: IsoDate): IsoDate | null {
  const { start, end } = schedule.period;
  return today >= start && today <= end ? today : null;
}

// "Dezembro 2026 a janeiro 2027", or "Dezembro 2026" when the period fits in one month.
export function periodMonthsTitle(period: Period): string {
  const first = formatMonthYear(period.start);
  const last = formatMonthYear(period.end);
  const title = first === last ? first : `${first} a ${last}`;
  return title.charAt(0).toUpperCase() + title.slice(1);
}

// "14 dez" on the first day of the period and on the 1st of a month; just "15" otherwise.
export function cellDayLabel(date: IsoDate, periodStart: IsoDate): string {
  const day = String(Number(date.slice(8, 10)));
  return date === periodStart || day === '1' ? `${day} ${shortMonth(date)}` : day;
}
