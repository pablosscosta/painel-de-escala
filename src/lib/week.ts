import { addDays, mondayOf } from './dates.ts';
import type { Holiday, IsoDate, Schedule, Shift } from './schedule.ts';
import { holidayOn } from './status.ts';

export type WeekDay =
  | { date: IsoDate; kind: 'work'; shift: Shift; holiday: Holiday | null }
  | { date: IsoDate; kind: 'off' | 'outside'; shift: null; holiday: Holiday | null };

// Mondays of every week that touches the period, in order.
export function periodWeeks(schedule: Schedule): IsoDate[] {
  const weeks: IsoDate[] = [];
  const lastMonday = mondayOf(schedule.period.end);
  for (
    let monday = mondayOf(schedule.period.start);
    monday <= lastMonday;
    monday = addDays(monday, 7)
  ) {
    weeks.push(monday);
  }
  return weeks;
}

// The week that holds today; the first one before the period and the last one after it.
export function initialWeekIndex(weeks: IsoDate[], today: IsoDate): number {
  const index = weeks.indexOf(mondayOf(today));
  if (index !== -1) {
    return index;
  }
  const first = weeks[0];
  return first !== undefined && today < first ? 0 : Math.max(weeks.length - 1, 0);
}

// The seven days from Monday to Sunday. Days without a record in the schedule are 'outside'.
export function weekDays(schedule: Schedule, weekStart: IsoDate): WeekDay[] {
  return Array.from({ length: 7 }, (_, offset) => {
    const date = addDays(weekStart, offset);
    const day = schedule.days.find((entry) => entry.date === date);
    const shift = day?.shift == null ? undefined : schedule.shifts[day.shift];

    if (day === undefined) {
      return { date, kind: 'outside', shift: null, holiday: null };
    }
    const holiday = holidayOn(schedule, date);
    return shift
      ? { date, kind: 'work', shift, holiday }
      : { date, kind: 'off', shift: null, holiday };
  });
}

// "Trabalho · 10:00–22:00", "Folga" or "Fora da escala". Shared by the week and the calendar.
export function dayLabel(day: WeekDay): string {
  switch (day.kind) {
    case 'work':
      return `Trabalho · ${day.shift.start}–${day.shift.end}`;
    case 'off':
      return 'Folga';
    case 'outside':
      return 'Fora da escala';
    default: {
      // Fails to compile if a new kind of day is not handled above.
      const unhandled: never = day;
      return unhandled;
    }
  }
}
