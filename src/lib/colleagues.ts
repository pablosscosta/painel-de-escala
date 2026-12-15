import type { ClockTime, IsoDate, ShiftCode } from './schedule.ts';

// Shape of the colleagues JSON (docs/specs/0005). Simpler than the schedule: no breaks, no
// holidays and no full coverage. A date missing from days is a day off or unknown.

export interface ColleagueShift {
  start: ClockTime;
  end: ClockTime;
}

export interface Colleague {
  firstName: string;
  days: Record<IsoDate, ShiftCode>;
}

export interface ColleagueRoster {
  shifts: Record<ShiftCode, ColleagueShift>;
  colleagues: Colleague[];
}

export interface ColleagueOnDate {
  firstName: string;
  start: ClockTime;
  end: ClockTime;
}

// Everyone scheduled on the date, at any time of the day, even without crossing the employee's
// shift. Ordered by start time, then by name. Expects a validated roster.
export function colleaguesOnDate(roster: ColleagueRoster, date: IsoDate): ColleagueOnDate[] {
  return roster.colleagues
    .flatMap(({ firstName, days }) => {
      const code = days[date];
      const shift = code === undefined ? undefined : roster.shifts[code];
      return shift ? [{ firstName, start: shift.start, end: shift.end }] : [];
    })
    .sort(
      (a, b) => a.start.localeCompare(b.start) || a.firstName.localeCompare(b.firstName, 'pt-BR'),
    );
}

// Everyone in the file with no shift on the date, by name. A date missing from days counts as a
// day off, so the list is only as complete as the spreadsheet it came from.
export function colleaguesOffOnDate(roster: ColleagueRoster, date: IsoDate): string[] {
  return roster.colleagues
    .filter(({ days }) => days[date] === undefined)
    .map(({ firstName }) => firstName)
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
