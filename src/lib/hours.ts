import { minutesOfDay, mondayOf } from './dates.ts';
import type { IsoDate, Schedule, Shift } from './schedule.ts';

export interface WeekTotal {
  // Monday of the week.
  weekStart: IsoDate;
  workedMinutes: number;
}

// Time at work minus the break. Shifts never cross midnight (docs/adr/0003).
export function shiftWorkedMinutes(shift: Shift): number {
  const atWork = minutesOfDay(shift.end) - minutesOfDay(shift.start);
  const onBreak = minutesOfDay(shift.breakEnd) - minutesOfDay(shift.breakStart);
  return atWork - onBreak;
}

// Worked minutes per Monday-to-Sunday week, in date order. Expects a validated schedule.
export function weeklyTotals(schedule: Schedule): WeekTotal[] {
  const totals = new Map<IsoDate, number>();
  const sortedDays = [...schedule.days].sort((a, b) => a.date.localeCompare(b.date));

  for (const day of sortedDays) {
    const weekStart = mondayOf(day.date);
    const shift = day.shift === null ? undefined : schedule.shifts[day.shift];
    const worked = shift ? shiftWorkedMinutes(shift) : 0;
    totals.set(weekStart, (totals.get(weekStart) ?? 0) + worked);
  }

  return [...totals].map(([weekStart, workedMinutes]) => ({ weekStart, workedMinutes }));
}

// 2640 → "44h"; 2670 → "44h30"
export function formatHours(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${String(hours)}h` : `${String(hours)}h${String(rest).padStart(2, '0')}`;
}
