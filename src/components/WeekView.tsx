import { useState } from 'react';
import { addDays, formatDateBr, formatWeekdayDate } from '../lib/dates';
import { formatHours, weeklyTotals } from '../lib/hours';
import type { LocalMoment } from '../lib/now';
import type { IsoDate, Schedule } from '../lib/schedule';
import { initialWeekIndex, periodWeeks, weekDays, type WeekDay } from '../lib/week';

interface WeekViewProps {
  schedule: Schedule;
  now: LocalMoment;
}

export default function WeekView({ schedule, now }: WeekViewProps) {
  const weeks = periodWeeks(schedule);
  // Only the first render picks the week; after that it is the person's choice (spec 0002).
  const [index, setIndex] = useState(() => initialWeekIndex(weeks, now.date));
  const weekStart = weeks[index] ?? weeks[0] ?? now.date;
  // aria-disabled instead of disabled: a disabled button drops the keyboard focus at the ends.
  const isFirst = index === 0;
  const isLast = index === weeks.length - 1;
  const worked =
    weeklyTotals(schedule).find((total) => total.weekStart === weekStart)?.workedMinutes ?? 0;

  return (
    <section className="week" aria-labelledby="week-title">
      <div className="week__header">
        <button
          type="button"
          className="week__arrow"
          aria-label="Semana anterior"
          aria-disabled={isFirst}
          onClick={() => {
            if (!isFirst) setIndex(index - 1);
          }}
        >
          ‹
        </button>
        <h2 className="week__title" id="week-title" aria-live="polite">
          Semana {index + 1} de {weeks.length} · {shortDate(weekStart)} a{' '}
          {shortDate(addDays(weekStart, 6))}
        </h2>
        <button
          type="button"
          className="week__arrow"
          aria-label="Próxima semana"
          aria-disabled={isLast}
          onClick={() => {
            if (!isLast) setIndex(index + 1);
          }}
        >
          ›
        </button>
      </div>
      <p className="week__total">{formatHours(worked)} trabalhadas</p>
      <ul className="week__days">
        {weekDays(schedule, weekStart).map((day) => (
          <DayRow key={day.date} day={day} isToday={day.date === now.date} />
        ))}
      </ul>
    </section>
  );
}

function DayRow({ day, isToday }: { day: WeekDay; isToday: boolean }) {
  return (
    <li
      className={`week__day week__day--${day.kind}${isToday ? ' week__day--today' : ''}`}
      aria-current={isToday ? 'date' : undefined}
    >
      <span className="week__date">
        {isToday && <strong className="week__today">Hoje · </strong>}
        {formatWeekdayDate(day.date)}
      </span>
      {/* Read as a pause between date and label; the layout already separates them on screen. */}
      <span className="visually-hidden"> · </span>
      <span className="week__label">{dayLabel(day)}</span>
      {day.holiday && (
        // The wrapper takes the full line; the tag inside keeps the width of its text.
        <span className="week__extra">
          <span className="week__holiday">Feriado: {day.holiday.name}</span>
        </span>
      )}
    </li>
  );
}

function dayLabel(day: WeekDay): string {
  switch (day.kind) {
    case 'work':
      return `Trabalho · ${day.shift.start}–${day.shift.end}`;
    case 'off':
      return 'Folga';
    case 'outside':
      return 'Fora da escala';
    default: {
      // Fails to compile if a new kind of day is not handled above.
      const unhandled: never = day;
      return unhandled;
    }
  }
}

// "2026-12-14" → "14/12"
function shortDate(date: IsoDate): string {
  return formatDateBr(date).slice(0, 5);
}
