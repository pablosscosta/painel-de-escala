import { checkDate, checkTime, isNonEmptyString, isRecord } from './checks.ts';
import type { ColleagueRoster } from './colleagues.ts';
import { minutesOfDay } from './dates.ts';
import type { Schedule } from './schedule.ts';

export type ColleaguesResult =
  { ok: true; roster: ColleagueRoster } | { ok: false; errors: string[] };

// Same approach as validateSchedule (docs/adr/0002): hand-written and collecting every error.
// Takes the validated schedule because the period and the store hours come from it.
export function validateColleagues(data: unknown, schedule: Schedule): ColleaguesResult {
  if (!isRecord(data)) {
    return { ok: false, errors: ['As colegas precisam ser um objeto JSON.'] };
  }

  const errors: string[] = [];
  const shiftCodes = validateShifts(data.shifts, schedule, errors);
  validateColleagueList(data.colleagues, shiftCodes, schedule, errors);
  // Extra fields are ignored, as in validateSchedule.
  return errors.length === 0
    ? { ok: true, roster: data as unknown as ColleagueRoster }
    : { ok: false, errors };
}

// Returns null when shifts itself is invalid, so days do not repeat the same error per day.
function validateShifts(shifts: unknown, schedule: Schedule, errors: string[]): Set<string> | null {
  if (!isRecord(shifts) || Object.keys(shifts).length === 0) {
    errors.push('shifts: informe ao menos um turno, indexado pelo código.');
    return null;
  }
  for (const [code, shift] of Object.entries(shifts)) {
    validateShift(shift, `shifts.${code}`, schedule, errors);
  }
  return new Set(Object.keys(shifts));
}

function validateShift(shift: unknown, path: string, schedule: Schedule, errors: string[]): void {
  if (!isRecord(shift)) {
    errors.push(`${path}: o turno precisa ser um objeto com start e end.`);
    return;
  }
  const startOk = checkTime(shift.start, `${path}.start`, errors);
  const endOk = checkTime(shift.end, `${path}.end`, errors);
  if (!startOk || !endOk) {
    return;
  }
  const start = shift.start as string;
  const end = shift.end as string;
  const { open, close } = schedule.storeHours;
  if (minutesOfDay(start) >= minutesOfDay(end)) {
    // Shifts crossing midnight are not supported (docs/adr/0003).
    errors.push(`${path}: a saída (${end}) precisa ser depois da entrada (${start}).`);
  } else if (minutesOfDay(start) < minutesOfDay(open) || minutesOfDay(end) > minutesOfDay(close)) {
    errors.push(
      `${path}: o turno (${start}–${end}) precisa ficar dentro do horário da loja (${open}–${close}).`,
    );
  }
}

function validateColleagueList(
  colleagues: unknown,
  shiftCodes: Set<string> | null,
  schedule: Schedule,
  errors: string[],
): void {
  if (!Array.isArray(colleagues)) {
    errors.push('colleagues: informe a lista de colegas (pode ser vazia).');
    return;
  }
  colleagues.forEach((colleague: unknown, index) => {
    const path = `colleagues[${String(index)}]`;
    if (!isRecord(colleague)) {
      errors.push(`${path}: a colega precisa ser um objeto com firstName e days.`);
      return;
    }
    if (!isNonEmptyString(colleague.firstName)) {
      errors.push(`${path}.firstName: informe o primeiro nome.`);
    } else if (colleague.firstName !== colleague.firstName.trim()) {
      errors.push(`${path}.firstName: tire os espaços do começo e do fim do nome.`);
    }
    validateDays(colleague.days, `${path}.days`, shiftCodes, schedule, errors);
  });
}

function validateDays(
  days: unknown,
  path: string,
  shiftCodes: Set<string> | null,
  schedule: Schedule,
  errors: string[],
): void {
  if (!isRecord(days)) {
    errors.push(`${path}: informe os dias como objeto { "AAAA-MM-DD": "código do turno" }.`);
    return;
  }
  const { start, end } = schedule.period;
  for (const [date, code] of Object.entries(days)) {
    const datePath = `${path}.${date}`;
    if (checkDate(date, datePath, errors) && (date < start || date > end)) {
      errors.push(`${datePath}: o dia está fora do período da escala (${start} a ${end}).`);
    }
    if (typeof code !== 'string') {
      errors.push(`${datePath}: use o código do turno.`);
    } else if (shiftCodes && !shiftCodes.has(code)) {
      errors.push(`${datePath}: o turno "${code}" não existe em shifts.`);
    }
  }
}
