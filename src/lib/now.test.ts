import { nowInSaoPaulo } from './now';

describe('nowInSaoPaulo', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reads the instant on the Brasília clock (UTC-3)', () => {
    expect(nowInSaoPaulo(new Date('2026-12-14T13:00:00Z'))).toEqual({
      date: '2026-12-14',
      time: '10:00',
    });
  });

  it('ignores the device time zone', () => {
    vi.stubEnv('TZ', 'Europe/Lisbon');
    // The device clock now reads 13:00 for this instant.
    expect(new Date('2026-12-14T13:00:00Z').getHours()).toBe(13);

    expect(nowInSaoPaulo(new Date('2026-12-14T13:00:00Z'))).toEqual({
      date: '2026-12-14',
      time: '10:00',
    });
  });

  it('keeps the previous day and year while it is still before midnight in Brasília', () => {
    expect(nowInSaoPaulo(new Date('2027-01-01T02:30:00Z'))).toEqual({
      date: '2026-12-31',
      time: '23:30',
    });
  });

  it('writes midnight as 00:00, not 24:00', () => {
    expect(nowInSaoPaulo(new Date('2027-01-01T03:00:00Z'))).toEqual({
      date: '2027-01-01',
      time: '00:00',
    });
  });
});
