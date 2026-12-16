import { useState } from 'react';
import { pickedDayText } from '../lib/colleagueTexts';
import type { ColleagueRoster } from '../lib/colleagues';
import { addDays, formatShortDate, formatWeekdayDate } from '../lib/dates';
import { formatHours, weeklyTotals } from '../lib/hours';
import type { LocalMoment } from '../lib/now';
import type { Schedule } from '../lib/schedule';
import { dayLabel, initialWeekIndex, periodWeeks, weekDays, type WeekDay } from '../lib/week';
import ColleagueLines from './ColleagueLines';

interface WeekViewProps {
  schedule: Schedule;
  // null leaves the days as plain rows: on the computer (Mês shows the colleagues beside) and when
  // colegas.json is invalid (docs/specs/0006).
  roster: ColleagueRoster | null;
  now: LocalMoment;
}

export default function WeekView({ schedule, roster, now }: WeekViewProps) {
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
          Semana {index + 1} de {weeks.length} · {formatShortDate(weekStart)} a{' '}
          {formatShortDate(addDays(weekStart, 6))}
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
      <ul className={`week__days${roster ? ' week__days--expandable' : ''}`}>
        {weekDays(schedule, weekStart).map((day) => (
          <DayRow key={day.date} day={day} roster={roster} isToday={day.date === now.date} />
        ))}
      </ul>
    </section>
  );
}

interface DayRowProps {
  day: WeekDay;
  roster: ColleagueRoster | null;
  isToday: boolean;
}

// A day of the period expands into the colleagues lines, right under it. The shared name makes the
// browser keep one day open at a time, without JavaScript.
function DayRow({ day, roster, isToday }: DayRowProps) {
  const expandable = roster !== null && day.kind !== 'outside';
  return (
    <li
      className={`week__day week__day--${day.kind}${isToday ? ' week__day--today' : ''}`}
      aria-current={isToday ? 'date' : undefined}
    >
      {expandable ? (
        <details name="semana-dia" className="week__details">
          <summary className="week__row">
            <DayRowContent day={day} isToday={isToday} />
          </summary>
          <div className="week__colleagues">
            <ColleagueLines
              roster={roster}
              date={day.date}
              text={pickedDayText(day.kind === 'work')}
            />
          </div>
        </details>
      ) : (
        <div className="week__row">
          <DayRowContent day={day} isToday={isToday} />
        </div>
      )}
    </li>
  );
}

function DayRowContent({ day, isToday }: { day: WeekDay; isToday: boolean }) {
  return (
    <>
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
    </>
  );
}
