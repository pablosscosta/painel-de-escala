import example from '@escala';
import { calendarWeeks, cellDayLabel, initialSelectedDay, periodMonthsTitle } from './calendar';
import type { Schedule } from './schedule';
import { validateSchedule } from './validateSchedule';

function exampleSchedule(): Schedule {
  const result = validateSchedule(example);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.schedule;
}

describe('calendarWeeks', () => {
  it('lays out the 28 days from 14/12 to 10/01 in 4 weeks of 7, across the new year', () => {
    const weeks = calendarWeeks(exampleSchedule());

    expect(weeks).toHaveLength(4);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]?.[0]?.date).toBe('2026-12-14');
    expect(weeks[2]?.[4]?.date).toBe('2027-01-01');
    expect(weeks[3]?.[6]?.date).toBe('2027-01-10');
  });

  it('keeps work, days off and holidays on each day', () => {
    const days = calendarWeeks(exampleSchedule()).flat();
    const on = (date: string) => days.find((day) => day.date === date);

    expect(on('2026-12-14')).toMatchObject({ kind: 'work', holiday: null });
    expect(on('2026-12-15')).toMatchObject({ kind: 'off', holiday: null });
    expect(on('2026-12-25')).toMatchObject({ kind: 'off', holiday: { name: 'Natal' } });
    expect(on('2027-01-01')).toMatchObject({
      kind: 'work',
      holiday: { name: 'Confraternização' },
    });
  });

  it('fills the days around a period that does not start on Monday as outside', () => {
    const schedule = exampleSchedule();
    const period = { start: '2026-12-16', end: '2026-12-22' };
    const days = schedule.days.filter((day) => day.date >= period.start && day.date <= period.end);
    const weeks = calendarWeeks({ ...schedule, period, days });

    expect(weeks).toHaveLength(2);
    expect(weeks[0]?.slice(0, 2).map((day) => day.kind)).toEqual(['outside', 'outside']);
    expect(weeks[0]?.[2]).toMatchObject({ date: '2026-12-16', kind: 'work' });
    expect(weeks[1]?.slice(2).every((day) => day.kind === 'outside')).toBe(true);
  });
});

describe('initialSelectedDay', () => {
  it.each([
    ['2026-12-13', null], // before the period
    ['2026-12-14', '2026-12-14'], // first day
    ['2026-12-31', '2026-12-31'],
    ['2027-01-10', '2027-01-10'], // last day
    ['2027-01-11', null], // after the period
  ])('on %s selects %s', (today, expected) => {
    expect(initialSelectedDay(exampleSchedule(), today)).toBe(expected);
  });
});

describe('periodMonthsTitle', () => {
  it('names both months when the period crosses the new year', () => {
    expect(periodMonthsTitle({ start: '2026-12-14', end: '2027-01-10' })).toBe(
      'Dezembro 2026 a janeiro 2027',
    );
  });

  it('names a single month once', () => {
    expect(periodMonthsTitle({ start: '2026-12-01', end: '2026-12-31' })).toBe('Dezembro 2026');
  });
});

describe('cellDayLabel', () => {
  it.each([
    ['2026-12-14', '14 dez'], // first day of the period
    ['2026-12-15', '15'],
    ['2027-01-01', '1 jan'], // first day of a month
    ['2027-01-02', '2'],
  ])('%s → %s', (date, label) => {
    expect(cellDayLabel(date, '2026-12-14')).toBe(label);
  });
});
