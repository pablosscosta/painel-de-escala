import example from '@escala';
import type { Schedule } from './schedule';
import { scheduleStatus } from './status';
import { validateSchedule } from './validateSchedule';

// Fictitious schedule: T1 from 10:00 to 22:00 with a break from 15:00 to 16:00, on alternate
// days from Monday 14/12; Christmas (25/12) is a day off and 01/01 is a workday.
const result = validateSchedule(example);
if (!result.ok) {
  throw new Error('The example schedule must be valid.');
}
const schedule: Schedule = result.schedule;
const t1 = schedule.shifts.T1;

function at(date: string, time: string) {
  return scheduleStatus(schedule, { date, time });
}

describe('scheduleStatus', () => {
  it('shows the first shift before the period starts', () => {
    expect(at('2026-12-13', '18:00')).toEqual({
      kind: 'upcoming',
      reason: 'outsidePeriod',
      holiday: null,
      next: { date: '2026-12-14', shift: t1 },
    });
  });

  it("shows today's shift before it starts", () => {
    expect(at('2026-12-14', '09:59')).toMatchObject({
      kind: 'upcoming',
      reason: 'beforeShift',
      next: { date: '2026-12-14' },
    });
  });

  it('is working from the exact start of the shift', () => {
    expect(at('2026-12-14', '10:00')).toEqual({
      kind: 'working',
      current: { date: '2026-12-14', shift: t1 },
      holiday: null,
      elapsedMinutes: 0,
    });
  });

  it('counts the minutes since the start of the shift', () => {
    expect(at('2026-12-14', '12:30')).toMatchObject({ kind: 'working', elapsedMinutes: 150 });
  });

  it.each(['15:00', '15:59'])('is on break at %s', (time) => {
    expect(at('2026-12-14', time)).toMatchObject({ kind: 'onBreak' });
  });

  it('is working again at the exact end of the break', () => {
    expect(at('2026-12-14', '16:00')).toMatchObject({ kind: 'working', elapsedMinutes: 360 });
  });

  it('is still working in the last minute of the shift', () => {
    expect(at('2026-12-14', '21:59')).toMatchObject({ kind: 'working' });
  });

  it('shows the next shift from the exact end of the shift', () => {
    expect(at('2026-12-14', '22:00')).toMatchObject({
      kind: 'upcoming',
      reason: 'afterShift',
      next: { date: '2026-12-16' },
    });
  });

  it('shows the next shift on a day off', () => {
    expect(at('2026-12-15', '11:00')).toMatchObject({
      kind: 'upcoming',
      reason: 'dayOff',
      holiday: null,
      next: { date: '2026-12-16' },
    });
  });

  it('names the holiday on a day off', () => {
    expect(at('2026-12-25', '11:00')).toMatchObject({
      kind: 'upcoming',
      reason: 'dayOff',
      holiday: { date: '2026-12-25', name: 'Natal' },
      next: { date: '2026-12-26' },
    });
  });

  it('names the holiday on a workday', () => {
    expect(at('2027-01-01', '11:00')).toMatchObject({
      kind: 'working',
      holiday: { name: 'Confraternização' },
    });
  });

  it('finds the next shift across the new year', () => {
    expect(at('2026-12-31', '23:00')).toMatchObject({
      kind: 'upcoming',
      reason: 'dayOff',
      next: { date: '2027-01-01' },
    });
  });

  it('is finished from the end of the last shift, even with days off left in the period', () => {
    expect(at('2027-01-09', '22:00')).toEqual({ kind: 'finished', periodEnd: '2027-01-10' });
    expect(at('2027-01-10', '11:00')).toEqual({ kind: 'finished', periodEnd: '2027-01-10' });
  });

  it('is finished after the period ends', () => {
    expect(at('2027-02-01', '11:00')).toEqual({ kind: 'finished', periodEnd: '2027-01-10' });
  });

  it('does not depend on the order of the days in the file', () => {
    const shuffled = { ...schedule, days: [...schedule.days].reverse() };

    expect(scheduleStatus(shuffled, { date: '2026-12-15', time: '11:00' })).toMatchObject({
      next: { date: '2026-12-16' },
    });
  });
});
