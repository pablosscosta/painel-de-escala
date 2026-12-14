import { addDays, datesBetween, isClockTime, isIsoDate, minutesOfDay } from './dates.ts';
import type { Holiday, Schedule, ScheduleDay, Shift } from './schedule.ts';

// A schedule covers about a month; the cap keeps a typo in the year from looping millions of days.
const MAX_PERIOD_DAYS = 366;

export type ValidationResult = { ok: true; schedule: Schedule } | { ok: false; errors: string[] };

// Hand-written on purpose: the format is small and Zod would be a production dependency
// (docs/adr/0002). Runs in two passes: first the shape of every field, collecting all errors;
// then, only if the shape is right, the rules across fields (store hours, missing days).
export function validateSchedule(data: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(data)) {
    return { ok: false, errors: ['A escala precisa ser um objeto JSON.'] };
  }

  validateEmployee(data.employee, errors);
  validatePeriod(data.period, errors);
  validateStoreHours(data.storeHours, errors);
  const shiftCodes = validateShifts(data.shifts, errors);
  validateHolidays(data.holidays, errors);
  validateDays(data.days, shiftCodes, errors);
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // Every field is well formed from here on; what is left are rules across fields. Extra fields
  // in the JSON are ignored, so the format can grow without breaking older code.
  const schedule = data as unknown as Schedule;
  validateShiftsWithinStoreHours(schedule, errors);
  validateCoverage(schedule, errors);
  return errors.length === 0 ? { ok: true, schedule } : { ok: false, errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function checkDate(value: unknown, path: string, errors: string[]): boolean {
  if (typeof value === 'string' && isIsoDate(value)) {
    return true;
  }
  errors.push(`${path}: data inválida (${JSON.stringify(value)}); use AAAA-MM-DD.`);
  return false;
}

function checkTime(value: unknown, path: string, errors: string[]): boolean {
  if (typeof value === 'string' && isClockTime(value)) {
    return true;
  }
  errors.push(`${path}: hora inválida (${JSON.stringify(value)}); use HH:MM de 00:00 a 23:59.`);
  return false;
}

function validateEmployee(employee: unknown, errors: string[]): void {
  if (!isRecord(employee) || !isNonEmptyString(employee.firstName)) {
    errors.push('employee.firstName: informe o primeiro nome da funcionária.');
  }
}

function validatePeriod(period: unknown, errors: string[]): void {
  if (!isRecord(period)) {
    errors.push('period: informe o início (start) e o fim (end) da escala.');
    return;
  }
  const startOk = checkDate(period.start, 'period.start', errors);
  const endOk = checkDate(period.end, 'period.end', errors);
  if (!startOk || !endOk) {
    return;
  }
  const start = period.start as string;
  const end = period.end as string;
  if (start > end) {
    errors.push('period: o início precisa ser antes ou igual ao fim.');
  } else if (end >= addDays(start, MAX_PERIOD_DAYS)) {
    errors.push(
      `period: a escala pode ter no máximo ${String(MAX_PERIOD_DAYS)} dias; confira o ano.`,
    );
  }
}

function validateStoreHours(storeHours: unknown, errors: string[]): void {
  if (!isRecord(storeHours)) {
    errors.push('storeHours: informe a abertura (open) e o fechamento (close) da loja.');
    return;
  }
  const openOk = checkTime(storeHours.open, 'storeHours.open', errors);
  const closeOk = checkTime(storeHours.close, 'storeHours.close', errors);
  if (
    openOk &&
    closeOk &&
    minutesOfDay(storeHours.open as string) >= minutesOfDay(storeHours.close as string)
  ) {
    errors.push('storeHours: o fechamento precisa ser depois da abertura.');
  }
}

// Returns null when shifts itself is invalid, so days do not repeat the same error per day.
function validateShifts(shifts: unknown, errors: string[]): Set<string> | null {
  if (!isRecord(shifts) || Object.keys(shifts).length === 0) {
    errors.push('shifts: informe ao menos um turno, indexado pelo código.');
    return null;
  }
  for (const [code, shift] of Object.entries(shifts)) {
    validateShift(shift, `shifts.${code}`, errors);
  }
  return new Set(Object.keys(shifts));
}

function validateShift(shift: unknown, path: string, errors: string[]): void {
  if (!isRecord(shift)) {
    errors.push(`${path}: o turno precisa ser um objeto.`);
    return;
  }
  if (!isNonEmptyString(shift.label)) {
    errors.push(`${path}.label: informe o nome do turno.`);
  }
  const timeFields = ['start', 'end', 'breakStart', 'breakEnd'] as const;
  const timesOk = timeFields
    .map((field) => checkTime(shift[field], `${path}.${field}`, errors))
    .every(Boolean);
  if (timesOk) {
    validateShiftTimes(shift as unknown as Shift, path, errors);
  }
}

function validateShiftTimes(shift: Shift, path: string, errors: string[]): void {
  const start = minutesOfDay(shift.start);
  const end = minutesOfDay(shift.end);
  const breakStart = minutesOfDay(shift.breakStart);
  const breakEnd = minutesOfDay(shift.breakEnd);

  if (start >= end) {
    // Shifts crossing midnight are not supported (docs/adr/0003).
    errors.push(`${path}: a saída (${shift.end}) precisa ser depois da entrada (${shift.start}).`);
  }
  if (breakStart >= breakEnd) {
    errors.push(
      `${path}: o fim do intervalo (${shift.breakEnd}) precisa ser depois do início (${shift.breakStart}).`,
    );
  }
  if (breakStart < start || breakEnd > end) {
    errors.push(
      `${path}: o intervalo (${shift.breakStart}–${shift.breakEnd}) precisa ficar dentro do turno (${shift.start}–${shift.end}).`,
    );
  }
}

function validateHolidays(holidays: unknown, errors: string[]): void {
  if (!Array.isArray(holidays)) {
    errors.push('holidays: informe a lista de feriados (pode ser vazia).');
    return;
  }
  holidays.forEach((holiday: unknown, index) => {
    const path = `holidays[${String(index)}]`;
    if (!isRecord(holiday)) {
      errors.push(`${path}: o feriado precisa ser um objeto com date e name.`);
      return;
    }
    checkDate(holiday.date, `${path}.date`, errors);
    if (!isNonEmptyString(holiday.name)) {
      errors.push(`${path}.name: informe o nome do feriado.`);
    }
  });
}

function validateDays(days: unknown, shiftCodes: Set<string> | null, errors: string[]): void {
  if (!Array.isArray(days)) {
    errors.push('days: informe a lista de dias da escala.');
    return;
  }
  days.forEach((day: unknown, index) => {
    const path = `days[${String(index)}]`;
    if (!isRecord(day)) {
      errors.push(`${path}: o dia precisa ser um objeto com date e shift.`);
      return;
    }
    checkDate(day.date, `${path}.date`, errors);
    if (day.shift === null) {
      return;
    }
    if (typeof day.shift !== 'string') {
      errors.push(`${path}.shift: use o código do turno ou null para folga.`);
    } else if (shiftCodes && !shiftCodes.has(day.shift)) {
      errors.push(`${path}.shift: o turno "${day.shift}" não existe em shifts.`);
    }
  });
}

// The rules below run only when every field is well formed, so they can trust the types.

function validateShiftsWithinStoreHours(schedule: Schedule, errors: string[]): void {
  const { open, close } = schedule.storeHours;
  for (const [code, shift] of Object.entries(schedule.shifts)) {
    const startsBeforeOpening = minutesOfDay(shift.start) < minutesOfDay(open);
    const endsAfterClosing = minutesOfDay(shift.end) > minutesOfDay(close);
    if (startsBeforeOpening || endsAfterClosing) {
      errors.push(
        `shifts.${code}: o turno (${shift.start}–${shift.end}) precisa ficar dentro do horário da loja (${open}–${close}).`,
      );
    }
  }
}

function validateCoverage(schedule: Schedule, errors: string[]): void {
  const { start, end } = schedule.period;
  const outsidePeriod = (date: string) => date < start || date > end;

  checkDuplicatesAndRange(schedule.days, 'days', 'dia', outsidePeriod, errors);
  checkDuplicatesAndRange(schedule.holidays, 'holidays', 'feriado', outsidePeriod, errors);

  const present = new Set(schedule.days.map((day) => day.date));
  for (const date of datesBetween(start, end)) {
    if (!present.has(date)) {
      errors.push(`days: falta o dia ${date}; todo dia do período precisa aparecer uma vez.`);
    }
  }
}

function checkDuplicatesAndRange(
  items: (ScheduleDay | Holiday)[],
  path: string,
  noun: string,
  outsidePeriod: (date: string) => boolean,
  errors: string[],
): void {
  const seen = new Set<string>();
  items.forEach(({ date }, index) => {
    const itemPath = `${path}[${String(index)}]`;
    if (seen.has(date)) {
      errors.push(`${itemPath}: o ${noun} ${date} aparece mais de uma vez.`);
    }
    if (outsidePeriod(date)) {
      errors.push(`${itemPath}: o ${noun} ${date} está fora do período da escala.`);
    }
    seen.add(date);
  });
}
