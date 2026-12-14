import example from '@escala';
import { loadSchedule } from './loadSchedule';

describe('loadSchedule', () => {
  it('returns the validated schedule without logging', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(loadSchedule(example).ok).toBe(true);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('logs every validation error for whoever edits the file', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(loadSchedule({}).ok).toBe(false);
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('employee.firstName'));
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('days: informe a lista'));
  });
});
