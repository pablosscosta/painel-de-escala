import exampleColleagues from '@colegas';
import example from '@escala';
import { colleaguesOffOnDate, colleaguesOnDate, type ColleagueRoster } from './colleagues';
import { validateColleagues } from './validateColleagues';
import { validateSchedule } from './validateSchedule';

function exampleRoster(): ColleagueRoster {
  const schedule = validateSchedule(example);
  if (!schedule.ok) throw new Error('The example schedule must be valid.');
  const colleagues = validateColleagues(exampleColleagues, schedule.schedule);
  if (!colleagues.ok) throw new Error('The example colleagues must be valid.');
  return colleagues.roster;
}

describe('colleaguesOnDate', () => {
  it('lists everyone on the day, by start time and then by name', () => {
    expect(colleaguesOnDate(exampleRoster(), '2026-12-14')).toEqual([
      { firstName: 'Bruno', start: '08:00', end: '16:00' },
      { firstName: 'Elisa', start: '08:00', end: '10:00' },
      { firstName: 'Davi', start: '14:00', end: '22:00' },
    ]);
  });

  it('includes a shift that does not cross the employee’s one', () => {
    const names = colleaguesOnDate(exampleRoster(), '2026-12-14').map((c) => c.firstName);

    // Elisa leaves at 10:00, when the employee arrives: still the same day.
    expect(names).toContain('Elisa');
  });

  it('leaves out other days and returns an empty list for a day with nobody', () => {
    expect(colleaguesOnDate(exampleRoster(), '2026-12-16').map((c) => c.firstName)).toEqual([
      'Bruno',
      'Davi',
    ]);
    expect(colleaguesOnDate(exampleRoster(), '2026-12-20')).toEqual([]);
  });

  it('sorts names the Portuguese way, accents included', () => {
    const roster: ColleagueRoster = {
      shifts: { A: { start: '08:00', end: '16:00' } },
      colleagues: [
        { firstName: 'Érica', days: { '2026-12-14': 'A' } },
        { firstName: 'Eduardo', days: { '2026-12-14': 'A' } },
        { firstName: 'Fábio', days: { '2026-12-14': 'A' } },
      ],
    };

    expect(colleaguesOnDate(roster, '2026-12-14').map((c) => c.firstName)).toEqual([
      'Eduardo',
      'Érica',
      'Fábio',
    ]);
  });
});

describe('colleaguesOffOnDate', () => {
  it('lists everyone with no shift on the day, by name', () => {
    expect(colleaguesOffOnDate(exampleRoster(), '2026-12-14')).toEqual(['Fábio']);
    expect(colleaguesOffOnDate(exampleRoster(), '2026-12-16')).toEqual(['Elisa', 'Fábio']);
  });

  it('sorts names the Portuguese way, accents included', () => {
    const roster: ColleagueRoster = {
      shifts: { A: { start: '08:00', end: '16:00' } },
      colleagues: [
        { firstName: 'Bruno', days: {} },
        { firstName: 'Álvaro', days: {} },
        { firstName: 'Ana', days: {} },
      ],
    };

    expect(colleaguesOffOnDate(roster, '2026-12-14')).toEqual(['Álvaro', 'Ana', 'Bruno']);
  });

  it('lists everyone when nobody works that day', () => {
    expect(colleaguesOffOnDate(exampleRoster(), '2026-12-20')).toEqual([
      'Bruno',
      'Davi',
      'Elisa',
      'Fábio',
    ]);
  });
});
