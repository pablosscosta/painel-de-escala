// Shape of the schedule JSON (docs/adr/0002). Dates are "YYYY-MM-DD" and times are "HH:MM",
// both local to America/Sao_Paulo (docs/adr/0003).

export type IsoDate = string;
export type ClockTime = string;
export type ShiftCode = string;

export interface Employee {
  firstName: string;
}

export interface Period {
  start: IsoDate;
  end: IsoDate;
}

// Opening hours of the store. Every shift has to fit inside them.
export interface StoreHours {
  open: ClockTime;
  close: ClockTime;
}

export interface Shift {
  label: string;
  start: ClockTime;
  end: ClockTime;
  breakStart: ClockTime;
  breakEnd: ClockTime;
}

// A holiday is extra information about a day, not a kind of day: it can also be a workday.
export interface Holiday {
  date: IsoDate;
  name: string;
}

export interface ScheduleDay {
  date: IsoDate;
  // null means a day off.
  shift: ShiftCode | null;
}

export interface Schedule {
  employee: Employee;
  period: Period;
  storeHours: StoreHours;
  shifts: Record<ShiftCode, Shift>;
  holidays: Holiday[];
  days: ScheduleDay[];
}
