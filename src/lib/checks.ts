import { isClockTime, isIsoDate } from './dates.ts';

// Field checks shared by the schedule and the colleagues validators. The check* functions push a
// message for whoever edits the JSON and tell the caller whether the field can be trusted.

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function checkDate(value: unknown, path: string, errors: string[]): boolean {
  if (typeof value === 'string' && isIsoDate(value)) {
    return true;
  }
  errors.push(`${path}: data inválida (${JSON.stringify(value)}); use AAAA-MM-DD.`);
  return false;
}

export function checkTime(value: unknown, path: string, errors: string[]): boolean {
  if (typeof value === 'string' && isClockTime(value)) {
    return true;
  }
  errors.push(`${path}: hora inválida (${JSON.stringify(value)}); use HH:MM de 00:00 a 23:59.`);
  return false;
}
