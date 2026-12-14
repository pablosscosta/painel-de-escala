import type { ClockTime, IsoDate } from './schedule.ts';

// A moment on the store's wall clock, in America/Sao_Paulo (docs/adr/0003).
export interface LocalMoment {
  date: IsoDate;
  time: ClockTime;
}

const saoPauloClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// The only place that turns a real instant into schedule time; everything else receives the
// result, so tests can fix any moment.
export function nowInSaoPaulo(instant: Date): LocalMoment {
  const parts = new Map(
    saoPauloClock.formatToParts(instant).map((part) => [part.type, part.value]),
  );
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.get(type) ?? '';
  return {
    date: `${part('year')}-${part('month')}-${part('day')}`,
    time: `${part('hour')}:${part('minute')}`,
  };
}
