import type { ClockTime, IsoDate } from './schedule.ts';

// Schedule dates are calendar dates with no time zone. Doing the arithmetic in UTC keeps it
// independent of the device's time zone (docs/adr/0003).

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const CLOCK_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value);
  if (!match) {
    return false;
  }
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  // Rejects dates that Date would roll over, like 2026-02-30.
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function isClockTime(value: string): boolean {
  return CLOCK_TIME.test(value);
}

export function minutesOfDay(time: ClockTime): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function toUtc(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function fromUtc(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, amount: number): IsoDate {
  return fromUtc(new Date(toUtc(date).getTime() + amount * MS_PER_DAY));
}

// Every date from start to end, both included. Empty when start is after end.
export function datesBetween(start: IsoDate, end: IsoDate): IsoDate[] {
  const dates: IsoDate[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    dates.push(date);
  }
  return dates;
}

// Weeks run from Monday to Sunday, as in the week view.
export function mondayOf(date: IsoDate): IsoDate {
  const weekday = toUtc(date).getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

// "2026-12-14" → "14/12/2026"
export function formatDateBr(date: IsoDate): string {
  return date.split('-').reverse().join('/');
}
