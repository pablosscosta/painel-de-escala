import exampleColleagues from '@colegas';
import example from '@escala';
import type { Schedule } from './schedule';
import { validateColleagues } from './validateColleagues';
import { validateSchedule } from './validateSchedule';

const scheduleResult = validateSchedule(example);
if (!scheduleResult.ok) {
  throw new Error('The example schedule must be valid.');
}
// Period 2026-12-14 to 2027-01-10, store from 08:00 to 22:00.
const schedule: Schedule = scheduleResult.schedule;

// Small valid file; each test breaks one rule on a copy.
function validData() {
  return {
    shifts: { A: { start: '08:00', end: '16:00' } },
    colleagues: [{ firstName: 'Bruno', days: { '2026-12-14': 'A' } }],
  };
}

function errorsOf(data: unknown): string[] {
  const result = validateColleagues(data, schedule);
  return result.ok ? [] : result.errors;
}

describe('validateColleagues', () => {
  it('accepts the example colleagues from the repository', () => {
    expect(validateColleagues(exampleColleagues, schedule)).toMatchObject({ ok: true });
  });

  it('accepts a valid file and returns it typed', () => {
    const result = validateColleagues(validData(), schedule);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.roster.colleagues[0]?.firstName).toBe('Bruno');
    }
  });

  it('accepts an empty list of colleagues, a compound name and extra fields', () => {
    expect(errorsOf({ ...validData(), colleagues: [] })).toEqual([]);
    expect(
      errorsOf({
        ...validData(),
        colleagues: [{ firstName: 'Ana Paula', days: {}, team: 'caixa' }],
      }),
    ).toEqual([]);
  });

  it('rejects something that is not an object', () => {
    expect(errorsOf([])).toEqual(['As colegas precisam ser um objeto JSON.']);
    expect(errorsOf(null)).toEqual(['As colegas precisam ser um objeto JSON.']);
  });

  it('reports missing shifts and colleagues together', () => {
    const errors = errorsOf({});

    expect(errors).toContain('shifts: informe ao menos um turno, indexado pelo código.');
    expect(errors).toContain('colleagues: informe a lista de colegas (pode ser vazia).');
  });

  it('rejects an empty shift table without repeating it on every day', () => {
    const errors = errorsOf({ ...validData(), shifts: {} });

    expect(errors).toEqual(['shifts: informe ao menos um turno, indexado pelo código.']);
  });

  it('rejects a shift that is not an object or has invalid times', () => {
    const errors = errorsOf({
      ...validData(),
      shifts: { A: { start: '08:00', end: '16:00' }, B: 'tarde', C: { start: '8h', end: '24:00' } },
    });

    expect(errors).toContain('shifts.B: o turno precisa ser um objeto com start e end.');
    expect(errors).toContain('shifts.C.start: hora inválida ("8h"); use HH:MM de 00:00 a 23:59.');
    expect(errors).toContain('shifts.C.end: hora inválida ("24:00"); use HH:MM de 00:00 a 23:59.');
  });

  it('rejects a shift that ends before it starts', () => {
    expect(errorsOf({ ...validData(), shifts: { A: { start: '16:00', end: '08:00' } } })).toEqual([
      'shifts.A: a saída (08:00) precisa ser depois da entrada (16:00).',
    ]);
  });

  it('rejects a shift outside the store hours of the schedule', () => {
    expect(errorsOf({ ...validData(), shifts: { A: { start: '07:00', end: '16:00' } } })).toEqual([
      'shifts.A: o turno (07:00–16:00) precisa ficar dentro do horário da loja (08:00–22:00).',
    ]);
  });

  it('rejects a colleague that is not an object, with no name or with no days', () => {
    const errors = errorsOf({
      ...validData(),
      colleagues: [
        'Bruno',
        { firstName: '  ', days: {} },
        { firstName: 'Davi', days: [] },
        { firstName: ' Elisa', days: {} },
      ],
    });

    expect(errors).toEqual([
      'colleagues[0]: a colega precisa ser um objeto com firstName e days.',
      'colleagues[1].firstName: informe o primeiro nome.',
      'colleagues[2].days: informe os dias como objeto { "AAAA-MM-DD": "código do turno" }.',
      'colleagues[3].firstName: tire os espaços do começo e do fim do nome.',
    ]);
  });

  it('rejects invalid dates, dates outside the period and unknown shift codes', () => {
    const errors = errorsOf({
      ...validData(),
      colleagues: [
        {
          firstName: 'Bruno',
          days: { '14/12/2026': 'A', '2026-12-13': 'A', '2027-01-11': 'A', '2026-12-15': 'Z' },
        },
        { firstName: 'Davi', days: { '2026-12-16': 7 } },
      ],
    });

    expect(errors).toEqual([
      'colleagues[0].days.14/12/2026: data inválida ("14/12/2026"); use AAAA-MM-DD.',
      'colleagues[0].days.2026-12-13: o dia está fora do período da escala (2026-12-14 a 2027-01-10).',
      'colleagues[0].days.2027-01-11: o dia está fora do período da escala (2026-12-14 a 2027-01-10).',
      'colleagues[0].days.2026-12-15: o turno "Z" não existe em shifts.',
      'colleagues[1].days.2026-12-16: use o código do turno.',
    ]);
  });
});
