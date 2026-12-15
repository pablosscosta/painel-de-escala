import exampleColleagues from '@colegas';
import example from '@escala';
import { validateSchedule } from '../lib/validateSchedule';
import { loadColleagues } from './loadColleagues';

const schedule = validateSchedule(example);
if (!schedule.ok) {
  throw new Error('The example schedule must be valid.');
}

describe('loadColleagues', () => {
  it('returns the validated colleagues without logging', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(loadColleagues(exampleColleagues, schedule.schedule).ok).toBe(true);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('logs every validation error for whoever edits the file', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(loadColleagues({}, schedule.schedule).ok).toBe(false);
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('shifts: informe'));
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('colleagues: informe'));
  });
});
