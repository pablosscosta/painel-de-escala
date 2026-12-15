import type { Schedule } from '../lib/schedule';
import { validateColleagues, type ColleaguesResult } from '../lib/validateColleagues';

// Same as loadSchedule: the console says what is wrong, the UI only shows a short message.
export function loadColleagues(data: unknown, schedule: Schedule): ColleaguesResult {
  const result = validateColleagues(data, schedule);
  if (!result.ok) {
    console.error(`Colegas inválidas:\n- ${result.errors.join('\n- ')}`);
  }
  return result;
}

// Without a valid schedule there is no period or store hours to check the colleagues against.
// The app only shows the schedule error then, so this never reaches the screen.
export const COLLEAGUES_NOT_CHECKED: ColleaguesResult = {
  ok: false,
  errors: ['As colegas não foram conferidas porque a escala é inválida.'],
};
