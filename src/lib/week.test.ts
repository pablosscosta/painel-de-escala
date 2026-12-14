import example from '@escala';
import type { Schedule } from './schedule';
import { validateSchedule } from './validateSchedule';
import { dayLabel, initialWeekIndex, periodWeeks, weekDays } from './week';

function exampleSchedule(): Schedule {
  const result = validateSchedule(example);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.schedule;
}

const WEEKS = ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04'];

describe('periodWeeks', () => {
  it('lists the Monday of each of the 4 weeks, across the new year', () => {
    expect(periodWeeks(exampleSchedule())).toEqual(WEEKS);
  });

  it('includes partial weeks when the period does not start on a Monday', () => {
    const schedule = exampleSchedule();
    const period = { start: '2026-12-16', end: '2026-12-21' };

    expect(periodWeeks({ ...schedule, period })).toEqual(['2026-12-14', '2026-12-21']);
  });
});

describe('initialWeekIndex', () => {
  it.each([
    ['2026-12-13', 0], // before the period
    ['2026-12-14', 0], // first day
    ['2026-12-27', 1], // Sunday still belongs to the week that started on Monday
    ['2026-12-31', 2], // the week crosses the new year
    ['2027-01-10', 3], // last day
    ['2027-01-11', 3], // after the period
  ])('on %s opens week %i', (today, expected) => {
    expect(initialWeekIndex(WEEKS, today)).toBe(expected);
  });

  it('falls back to 0 with no weeks', () => {
    expect(initialWeekIndex([], '2026-12-14')).toBe(0);
  });
});

describe('weekDays', () => {
  it('returns Monday to Sunday with work and days off', () => {
    const days = weekDays(exampleSchedule(), '2026-12-14');

    expect(days.map((day) => day.date)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ]);
    expect(days.map((day) => day.kind)).toEqual([
      'work',
      'off',
      'work',
      'off',
      'work',
      'off',
      'work',
    ]);
    expect(days[0]?.shift).toMatchObject({ start: '10:00', end: '22:00' });
    expect(days[1]?.shift).toBeNull();
  });

  it('keeps a holiday on a day off as a day off with the holiday', () => {
    const christmas = weekDays(exampleSchedule(), '2026-12-21')[4];

    expect(christmas).toMatchObject({
      date: '2026-12-25',
      kind: 'off',
      holiday: { name: 'Natal' },
    });
  });

  it('keeps a holiday on a workday as work with the holiday', () => {
    const newYear = weekDays(exampleSchedule(), '2026-12-28')[4];

    expect(newYear).toMatchObject({
      date: '2027-01-01',
      kind: 'work',
      shift: { start: '10:00' },
      holiday: { name: 'Confraternização' },
    });
  });

  it('marks days without a record as outside the schedule', () => {
    const schedule = exampleSchedule();
    const days = schedule.days.filter((day) => day.date >= '2026-12-16');

    const week = weekDays({ ...schedule, days }, '2026-12-14');

    expect(week.slice(0, 3).map((day) => day.kind)).toEqual(['outside', 'outside', 'work']);
    expect(week[0]).toMatchObject({ shift: null, holiday: null });
  });
});

describe('dayLabel', () => {
  it('names each kind of day in text', () => {
    const [work, off] = weekDays(exampleSchedule(), '2026-12-14');
    const outside = weekDays(exampleSchedule(), '2027-01-11')[0];

    expect(work && dayLabel(work)).toBe('Trabalho · 10:00–22:00');
    expect(off && dayLabel(off)).toBe('Folga');
    expect(outside && dayLabel(outside)).toBe('Fora da escala');
  });
});
