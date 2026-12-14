import example from '@escala';
import { formatHours, shiftWorkedMinutes, weeklyTotals } from './hours';
import type { Schedule } from './schedule';
import { validateSchedule } from './validateSchedule';

function exampleSchedule(): Schedule {
  const result = validateSchedule(example);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.schedule;
}

describe('shiftWorkedMinutes', () => {
  it('subtracts the break from the time at work', () => {
    const shift = {
      label: 'Tarde',
      start: '10:00',
      end: '22:00',
      breakStart: '15:00',
      breakEnd: '16:00',
    };

    expect(shiftWorkedMinutes(shift)).toBe(11 * 60);
  });

  it('handles minutes that are not whole hours', () => {
    const shift = {
      label: 'Manhã',
      start: '07:45',
      end: '14:00',
      breakStart: '11:00',
      breakEnd: '11:15',
    };

    expect(shiftWorkedMinutes(shift)).toBe(6 * 60);
  });
});

describe('weeklyTotals', () => {
  it('adds up the example schedule per Monday-to-Sunday week', () => {
    // T1 is 10:00–22:00 with a one-hour break: 11 h per workday.
    expect(weeklyTotals(exampleSchedule())).toEqual([
      { weekStart: '2026-12-14', workedMinutes: 44 * 60 }, // 14, 16, 18, 20
      { weekStart: '2026-12-21', workedMinutes: 33 * 60 }, // 22, 24, 26 (25 is a holiday off)
      { weekStart: '2026-12-28', workedMinutes: 44 * 60 }, // 28, 30, 01 (holiday worked), 03
      { weekStart: '2027-01-04', workedMinutes: 33 * 60 }, // 05, 07, 09
    ]);
  });

  it('groups a period that does not start on a Monday and lists weeks in date order', () => {
    const schedule = exampleSchedule();
    const days = [
      { date: '2027-01-04', shift: 'T1' }, // Monday
      { date: '2027-01-02', shift: 'T1' }, // Saturday
      { date: '2027-01-03', shift: null }, // Sunday
    ];

    expect(weeklyTotals({ ...schedule, days })).toEqual([
      { weekStart: '2026-12-28', workedMinutes: 11 * 60 },
      { weekStart: '2027-01-04', workedMinutes: 11 * 60 },
    ]);
  });

  it('returns zero for a week with only days off', () => {
    const schedule = exampleSchedule();
    const days = [{ date: '2026-12-15', shift: null }];

    expect(weeklyTotals({ ...schedule, days })).toEqual([
      { weekStart: '2026-12-14', workedMinutes: 0 },
    ]);
  });
});

describe('formatHours', () => {
  it.each([
    [44 * 60, '44h'],
    [0, '0h'],
    [6 * 60 + 5, '6h05'],
  ])('formats %i minutes as %s', (minutes, expected) => {
    expect(formatHours(minutes)).toBe(expected);
  });
});
