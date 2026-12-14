import example from '@escala';
import { validateSchedule } from './validateSchedule';

// Small valid schedule; each test breaks one rule on a copy.
function validData() {
  return {
    employee: { firstName: 'Ana' },
    period: { start: '2026-12-30', end: '2027-01-02' },
    storeHours: { open: '08:00', close: '22:00' },
    shifts: {
      M1: { label: 'Manhã', start: '08:00', end: '14:00', breakStart: '11:00', breakEnd: '11:15' },
    },
    holidays: [{ date: '2027-01-01', name: 'Confraternização' }],
    days: [
      { date: '2026-12-30', shift: 'M1' },
      { date: '2026-12-31', shift: null },
      { date: '2027-01-01', shift: 'M1' },
      { date: '2027-01-02', shift: null },
    ] as { date: string; shift: string | null }[],
  };
}

function errorsOf(data: unknown): string[] {
  const result = validateSchedule(data);
  return result.ok ? [] : result.errors;
}

describe('validateSchedule', () => {
  it('accepts the example schedule from the repository', () => {
    expect(validateSchedule(example)).toMatchObject({ ok: true });
  });

  it('accepts a valid schedule and returns it typed', () => {
    const result = validateSchedule(validData());

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.schedule.employee.firstName).toBe('Ana');
    }
  });

  it.each([null, [], 'texto', 42])('rejects %j as the root value', (data) => {
    expect(errorsOf(data)).toEqual(['A escala precisa ser um objeto JSON.']);
  });

  it('requires the first name', () => {
    const data = { ...validData(), employee: { firstName: '  ' } };

    expect(errorsOf(data)).toEqual(['employee.firstName: informe o primeiro nome da funcionária.']);
  });

  describe('period', () => {
    it('requires the period object', () => {
      const data = { ...validData(), period: undefined };

      expect(errorsOf(data)).toContain('period: informe o início (start) e o fim (end) da escala.');
    });

    it('rejects a badly formatted date', () => {
      const data = { ...validData(), period: { start: '30/12/2026', end: '2027-01-02' } };

      expect(errorsOf(data)).toEqual([
        'period.start: data inválida ("30/12/2026"); use AAAA-MM-DD.',
      ]);
    });

    it('rejects a date that does not exist in the calendar', () => {
      const data = { ...validData(), period: { start: '2026-12-30', end: '2027-02-30' } };

      expect(errorsOf(data)).toEqual(['period.end: data inválida ("2027-02-30"); use AAAA-MM-DD.']);
    });

    it('rejects a start after the end', () => {
      const data = { ...validData(), period: { start: '2027-01-02', end: '2026-12-30' } };

      expect(errorsOf(data)).toEqual(['period: o início precisa ser antes ou igual ao fim.']);
    });

    it('rejects a period longer than a year, usually a typo in the year', () => {
      const data = { ...validData(), period: { start: '2026-12-30', end: '9027-01-02' } };

      expect(errorsOf(data)).toEqual([
        'period: a escala pode ter no máximo 366 dias; confira o ano.',
      ]);
    });

    it('accepts a period of exactly 366 days', () => {
      const data = { ...validData(), period: { start: '2027-01-01', end: '2028-01-01' } };

      expect(errorsOf(data)).not.toContain(
        'period: a escala pode ter no máximo 366 dias; confira o ano.',
      );
    });
  });

  describe('storeHours', () => {
    it('requires the store hours', () => {
      const data = { ...validData(), storeHours: undefined };

      expect(errorsOf(data)).toEqual([
        'storeHours: informe a abertura (open) e o fechamento (close) da loja.',
      ]);
    });

    it('rejects a badly formatted time', () => {
      const data = { ...validData(), storeHours: { open: '8h', close: '22:00' } };

      expect(errorsOf(data)).toEqual([
        'storeHours.open: hora inválida ("8h"); use HH:MM de 00:00 a 23:59.',
      ]);
    });

    it('rejects a closing time that is not after the opening', () => {
      const data = { ...validData(), storeHours: { open: '22:00', close: '08:00' } };

      expect(errorsOf(data)).toContain('storeHours: o fechamento precisa ser depois da abertura.');
    });

    it.each([
      ['07:30', '14:00', '12:00', '12:15'],
      ['16:00', '22:30', '19:00', '19:15'],
    ])(
      'rejects a shift from %s to %s outside the store hours',
      (start, end, breakStart, breakEnd) => {
        const data = validData();
        // Break inside the shift, so only the store-hours rule fails.
        const shifts = {
          M1: {
            ...data.shifts.M1,
            start,
            end,
            breakStart,
            breakEnd,
          },
        };

        expect(errorsOf({ ...data, shifts })).toEqual([
          `shifts.M1: o turno (${start}–${end}) precisa ficar dentro do horário da loja (08:00–22:00).`,
        ]);
      },
    );

    it('accepts a shift from opening to closing', () => {
      const data = validData();
      const shifts = { M1: { ...data.shifts.M1, start: '08:00', end: '22:00' } };

      expect(errorsOf({ ...data, shifts })).toEqual([]);
    });
  });

  describe('shifts', () => {
    it('requires at least one shift, without repeating the error for each day', () => {
      const data = { ...validData(), shifts: {} };

      expect(errorsOf(data)).toEqual(['shifts: informe ao menos um turno, indexado pelo código.']);
    });

    it('requires each shift to be an object with a label', () => {
      const data = {
        ...validData(),
        shifts: { ...validData().shifts, X: 'oops', Y: { ...validData().shifts.M1, label: '' } },
      };

      expect(errorsOf(data)).toEqual([
        'shifts.X: o turno precisa ser um objeto.',
        'shifts.Y.label: informe o nome do turno.',
      ]);
    });

    it.each(['8:00', '24:00', '08:60', 800])('rejects the time %j', (time) => {
      const data = validData();
      const shifts = { M1: { ...data.shifts.M1, start: time } };

      expect(errorsOf({ ...data, shifts })).toEqual([
        `shifts.M1.start: hora inválida (${JSON.stringify(time)}); use HH:MM de 00:00 a 23:59.`,
      ]);
    });

    it('rejects a shift that ends before it starts (crossing midnight)', () => {
      const data = validData();
      const shifts = {
        M1: {
          ...data.shifts.M1,
          start: '22:00',
          end: '06:00',
          breakStart: '23:00',
          breakEnd: '23:30',
        },
      };

      expect(errorsOf({ ...data, shifts })).toContain(
        'shifts.M1: a saída (06:00) precisa ser depois da entrada (22:00).',
      );
    });

    it('rejects a break that ends before it starts', () => {
      const data = validData();
      const shifts = { M1: { ...data.shifts.M1, breakStart: '12:00', breakEnd: '11:00' } };

      expect(errorsOf({ ...data, shifts })).toEqual([
        'shifts.M1: o fim do intervalo (11:00) precisa ser depois do início (12:00).',
      ]);
    });

    it.each([
      ['07:30', '08:30'],
      ['13:30', '14:30'],
    ])('rejects a break from %s to %s outside the shift', (breakStart, breakEnd) => {
      const data = validData();
      const shifts = { M1: { ...data.shifts.M1, breakStart, breakEnd } };

      expect(errorsOf({ ...data, shifts })).toEqual([
        `shifts.M1: o intervalo (${breakStart}–${breakEnd}) precisa ficar dentro do turno (08:00–14:00).`,
      ]);
    });

    it('accepts a break touching the edges of the shift', () => {
      const data = validData();
      const shifts = { M1: { ...data.shifts.M1, breakStart: '08:00', breakEnd: '14:00' } };

      expect(errorsOf({ ...data, shifts })).toEqual([]);
    });
  });

  describe('holidays', () => {
    it('requires a list', () => {
      const data = { ...validData(), holidays: undefined };

      expect(errorsOf(data)).toEqual(['holidays: informe a lista de feriados (pode ser vazia).']);
    });

    it('accepts an empty list', () => {
      expect(errorsOf({ ...validData(), holidays: [] })).toEqual([]);
    });

    it('checks each holiday', () => {
      const data = { ...validData(), holidays: ['Natal', { date: '2026-13-01', name: '' }] };

      expect(errorsOf(data)).toEqual([
        'holidays[0]: o feriado precisa ser um objeto com date e name.',
        'holidays[1].date: data inválida ("2026-13-01"); use AAAA-MM-DD.',
        'holidays[1].name: informe o nome do feriado.',
      ]);
    });

    it('rejects a repeated holiday or one outside the period', () => {
      const data = validData();
      data.holidays.push(
        { date: '2027-01-01', name: 'De novo' },
        { date: '2026-12-25', name: 'Natal' },
      );

      expect(errorsOf(data)).toEqual([
        'holidays[1]: o feriado 2027-01-01 aparece mais de uma vez.',
        'holidays[2]: o feriado 2026-12-25 está fora do período da escala.',
      ]);
    });
  });

  describe('days', () => {
    it('requires a list', () => {
      const data = { ...validData(), days: {} };

      expect(errorsOf(data)).toEqual(['days: informe a lista de dias da escala.']);
    });

    it('checks the shape of each day', () => {
      const data = validData();
      const days = [...data.days, 'feriado', { date: '2027-1-3', shift: 1 }];

      expect(errorsOf({ ...data, days })).toEqual([
        'days[4]: o dia precisa ser um objeto com date e shift.',
        'days[5].date: data inválida ("2027-1-3"); use AAAA-MM-DD.',
        'days[5].shift: use o código do turno ou null para folga.',
      ]);
    });

    it('rejects a shift code that does not exist', () => {
      const data = validData();
      data.days[0] = { date: '2026-12-30', shift: 'X9' };

      expect(errorsOf(data)).toEqual(['days[0].shift: o turno "X9" não existe em shifts.']);
    });

    it('rejects a missing day', () => {
      const data = validData();
      data.days.splice(1, 1);

      expect(errorsOf(data)).toEqual([
        'days: falta o dia 2026-12-31; todo dia do período precisa aparecer uma vez.',
      ]);
    });

    it('rejects a repeated day', () => {
      const data = validData();
      data.days.push({ date: '2026-12-31', shift: 'M1' });

      expect(errorsOf(data)).toEqual(['days[4]: o dia 2026-12-31 aparece mais de uma vez.']);
    });

    it('rejects a day outside the period', () => {
      const data = validData();
      data.days.push({ date: '2027-01-03', shift: null });

      expect(errorsOf(data)).toEqual(['days[4]: o dia 2027-01-03 está fora do período da escala.']);
    });

    it('accepts days out of order', () => {
      const data = validData();
      data.days.reverse();

      expect(errorsOf(data)).toEqual([]);
    });
  });

  it('reports every problem at once', () => {
    const data = { ...validData(), employee: {}, days: [{ date: '2026-12-30', shift: 'X9' }] };

    expect(errorsOf(data)).toHaveLength(2);
  });
});
