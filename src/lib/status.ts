import { minutesOfDay } from './dates.ts';
import type { LocalMoment } from './now.ts';
import type { Holiday, IsoDate, Schedule, Shift } from './schedule.ts';

export interface ShiftOnDate {
  date: IsoDate;
  shift: Shift;
}

// Why there is no shift going on right now, when one is coming.
export type IdleReason = 'beforeShift' | 'afterShift' | 'dayOff' | 'outsidePeriod';

export type ScheduleStatus =
  | { kind: 'working'; current: ShiftOnDate; holiday: Holiday | null; elapsedMinutes: number }
  | { kind: 'onBreak'; current: ShiftOnDate; holiday: Holiday | null; elapsedMinutes: number }
  | { kind: 'upcoming'; reason: IdleReason; holiday: Holiday | null; next: ShiftOnDate }
  | { kind: 'finished'; periodEnd: IsoDate };

// What the "Hoje" card shows at a given moment. Expects a validated schedule. A shift includes
// its start and excludes its end (at 22:00 a 10:00–22:00 shift is over); the break likewise.
export function scheduleStatus(schedule: Schedule, now: LocalMoment): ScheduleStatus {
  const nowMinutes = minutesOfDay(now.time);
  const today = schedule.days.find((day) => day.date === now.date);
  const todayShift = today?.shift == null ? undefined : schedule.shifts[today.shift];
  const holiday = holidayOn(schedule, now.date);

  if (todayShift && isWithin(nowMinutes, todayShift.start, todayShift.end)) {
    const current = { date: now.date, shift: todayShift };
    const elapsedMinutes = nowMinutes - minutesOfDay(todayShift.start);
    const kind = isWithin(nowMinutes, todayShift.breakStart, todayShift.breakEnd)
      ? 'onBreak'
      : 'working';
    return { kind, current, holiday, elapsedMinutes };
  }

  const next = nextShift(schedule, now);
  if (!next) {
    return { kind: 'finished', periodEnd: schedule.period.end };
  }
  return {
    kind: 'upcoming',
    reason: idleReason(today !== undefined, todayShift, nowMinutes),
    holiday,
    next,
  };
}

export function holidayOn(schedule: Schedule, date: IsoDate): Holiday | null {
  return schedule.holidays.find((holiday) => holiday.date === date) ?? null;
}

function isWithin(minutes: number, start: string, end: string): boolean {
  return minutesOfDay(start) <= minutes && minutes < minutesOfDay(end);
}

function nextShift(schedule: Schedule, now: LocalMoment): ShiftOnDate | null {
  const nowMinutes = minutesOfDay(now.time);
  const sortedDays = [...schedule.days].sort((a, b) => a.date.localeCompare(b.date));

  for (const day of sortedDays) {
    const shift = day.shift === null ? undefined : schedule.shifts[day.shift];
    const startsLater =
      day.date > now.date ||
      (day.date === now.date && shift && nowMinutes < minutesOfDay(shift.start));
    if (shift && startsLater) {
      return { date: day.date, shift };
    }
  }
  return null;
}

function idleReason(
  inPeriod: boolean,
  todayShift: Shift | undefined,
  nowMinutes: number,
): IdleReason {
  if (!inPeriod) {
    return 'outsidePeriod';
  }
  if (!todayShift) {
    return 'dayOff';
  }
  return nowMinutes < minutesOfDay(todayShift.start) ? 'beforeShift' : 'afterShift';
}
