import { validateSchedule, type ValidationResult } from '../lib/validateSchedule';

// Validates the imported JSON and reports what is wrong in the console, for whoever edits the
// file. The person using the site only sees the friendly message from the UI.
export function loadSchedule(data: unknown): ValidationResult {
  const result = validateSchedule(data);
  if (!result.ok) {
    console.error(`Escala inválida:\n- ${result.errors.join('\n- ')}`);
  }
  return result;
}
