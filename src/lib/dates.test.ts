import {
  addDays,
  datesBetween,
  formatDateBr,
  formatMonthYear,
  formatShortDate,
  formatWeekdayDate,
  isClockTime,
  isIsoDate,
  minutesOfDay,
  mondayOf,
  relativeDay,
  relativeDayInSentence,
  shortMonth,
} from './dates';

describe('isIsoDate', () => {
  it.each(['2026-12-14', '2028-02-29'])('accepts %s', (date) => {
    expect(isIsoDate(date)).toBe(true);
  });

  it.each(['2026-12-1', '14/12/2026', '2026-02-29', '2026-13-01', '2026-12-32', ''])(
    'rejects %j',
    (date) => {
      expect(isIsoDate(date)).toBe(false);
    },
  );
});

describe('isClockTime', () => {
  it.each(['00:00', '08:05', '23:59'])('accepts %s', (time) => {
    expect(isClockTime(time)).toBe(true);
  });

  it.each(['8:00', '24:00', '12:60', '12h00'])('rejects %s', (time) => {
    expect(isClockTime(time)).toBe(false);
  });
});

describe('date arithmetic', () => {
  it('converts a time to minutes of the day', () => {
    expect(minutesOfDay('13:45')).toBe(13 * 60 + 45);
  });

  it('adds days across the turn of the year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('lists every date between two dates, both included', () => {
    expect(datesBetween('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(datesBetween('2027-01-02', '2026-12-30')).toEqual([]);
  });

  it.each([
    ['2026-12-14', '2026-12-14'], // Monday
    ['2026-12-20', '2026-12-14'], // Sunday
    ['2027-01-01', '2026-12-28'], // Friday, week starts in the previous year
  ])('finds the Monday of %s', (date, monday) => {
    expect(mondayOf(date)).toBe(monday);
  });

  it('formats a date the Brazilian way', () => {
    expect(formatDateBr('2027-01-10')).toBe('10/01/2027');
  });
});

describe('formatWeekdayDate', () => {
  it.each([
    ['2026-12-14', 'Segunda, 14/12'],
    ['2026-12-17', 'Quinta, 17/12'],
    ['2026-12-20', 'Domingo, 20/12'],
    ['2027-01-02', 'Sábado, 02/01'],
  ])('%s → %s', (date, label) => {
    expect(formatWeekdayDate(date)).toBe(label);
  });
});

describe('formatShortDate', () => {
  it.each([
    ['2026-12-14', '14/12'],
    ['2027-01-01', '01/01'],
  ])('%s → %s', (date, label) => {
    expect(formatShortDate(date)).toBe(label);
  });
});

describe('month labels', () => {
  it.each([
    ['2026-12-14', 'dezembro 2026', 'dez'],
    ['2027-01-01', 'janeiro 2027', 'jan'],
    ['2027-03-31', 'março 2027', 'mar'],
  ])('%s → %s, %s', (date, monthYear, short) => {
    expect(formatMonthYear(date)).toBe(monthYear);
    expect(shortMonth(date)).toBe(short);
  });
});

describe('relativeDay', () => {
  it.each([
    ['2026-12-14', 'Hoje'],
    ['2026-12-15', 'Amanhã'],
    ['2026-12-17', 'Quinta, 17/12'],
  ])('from 14/12, %s is %s', (date, label) => {
    expect(relativeDay(date, '2026-12-14')).toBe(label);
  });

  it('crosses the new year', () => {
    expect(relativeDay('2027-01-01', '2026-12-31')).toBe('Amanhã');
  });
});

describe('relativeDayInSentence', () => {
  it.each([
    ['2026-12-14', 'hoje'],
    ['2026-12-15', 'amanhã'],
    ['2026-12-16', 'na quarta, 16/12'],
    ['2026-12-19', 'no sábado, 19/12'],
    ['2026-12-20', 'no domingo, 20/12'],
  ])('from 14/12, %s is %s', (date, label) => {
    expect(relativeDayInSentence(date, '2026-12-14')).toBe(label);
  });
});
