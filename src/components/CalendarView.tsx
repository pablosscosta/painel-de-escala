import { useState } from 'react';
import {
  calendarWeeks,
  cellDayLabel,
  initialSelectedDay,
  periodMonthsTitle,
} from '../lib/calendar';
import { COLLEAGUES_ERROR, pickedDayText } from '../lib/colleagueTexts';
import { formatWeekdayDate } from '../lib/dates';
import { formatHours, shiftWorkedMinutes } from '../lib/hours';
import type { LocalMoment } from '../lib/now';
import type { IsoDate, Schedule } from '../lib/schedule';
import type { ColleaguesResult } from '../lib/validateColleagues';
import { dayLabel, type WeekDay } from '../lib/week';
import ColleagueLines from './ColleagueLines';

interface CalendarViewProps {
  schedule: Schedule;
  colleagues: ColleaguesResult;
  now: LocalMoment;
}

const WEEKDAY_HEADERS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function CalendarView({ schedule, colleagues, now }: CalendarViewProps) {
  // Only the first render picks the day; after that it is the person's choice (spec 0003).
  const [selected, setSelected] = useState(() => initialSelectedDay(schedule, now.date));
  const days = calendarWeeks(schedule).flat();
  const selectedDay = days.find((day) => day.date === selected && day.kind !== 'outside');

  return (
    <section className="calendar" aria-labelledby="calendar-title">
      <h2 className="calendar__title" id="calendar-title">
        {periodMonthsTitle(schedule.period)}
      </h2>
      {/* Every day button already says its weekday, so the header is only visual. */}
      <div className="calendar__weekdays" aria-hidden="true">
        {WEEKDAY_HEADERS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ul className="calendar__days">
        {days.map((day) => (
          <li key={day.date} aria-hidden={day.kind === 'outside' ? true : undefined}>
            {day.kind !== 'outside' && (
              <DayCell
                day={day}
                periodStart={schedule.period.start}
                isToday={day.date === now.date}
                isSelected={day.date === selected}
                onSelect={setSelected}
              />
            )}
          </li>
        ))}
      </ul>
      <p className="calendar__legend">
        <span className="calendar__dot" aria-hidden="true" /> Feriado
      </p>
      <div
        className="calendar__detail"
        role="region"
        aria-label="Detalhe do dia"
        aria-live="polite"
      >
        {selectedDay ? (
          <DayDetail day={selectedDay} colleagues={colleagues} />
        ) : (
          <p>Toque num dia para ver o horário.</p>
        )}
      </div>
    </section>
  );
}

interface DayCellProps {
  day: WeekDay;
  periodStart: IsoDate;
  isToday: boolean;
  isSelected: boolean;
  onSelect: (date: IsoDate) => void;
}

function DayCell({ day, periodStart, isToday, isSelected, onSelect }: DayCellProps) {
  const name = [
    isToday ? 'Hoje' : null,
    formatWeekdayDate(day.date),
    dayLabel(day),
    day.holiday ? `Feriado: ${day.holiday.name}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <button
      type="button"
      className={`calendar__day calendar__day--${day.kind}${isToday ? ' calendar__day--today' : ''}`}
      aria-label={name}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      onClick={() => {
        onSelect(day.date);
      }}
    >
      <span className="calendar__number">{cellDayLabel(day.date, periodStart)}</span>
      {day.kind === 'work' ? (
        <>
          <span>{day.shift.start}</span>
          <span>{day.shift.end}</span>
        </>
      ) : (
        <span className="calendar__off">Folga</span>
      )}
      {day.holiday && <span className="calendar__dot" />}
    </button>
  );
}

function DayDetail({ day, colleagues }: { day: WeekDay; colleagues: ColleaguesResult }) {
  return (
    <>
      <h3 className="calendar__detail-title">
        {formatWeekdayDate(day.date)} · {day.kind === 'work' ? 'Trabalho' : 'Folga'}
      </h3>
      {day.kind === 'work' && (
        <>
          <p>
            Horário: {day.shift.start}–{day.shift.end}
          </p>
          <p>
            Intervalo: {day.shift.breakStart}–{day.shift.breakEnd}
          </p>
          <p>{formatHours(shiftWorkedMinutes(day.shift))} trabalhadas</p>
        </>
      )}
      {day.holiday && <p className="calendar__holiday">Feriado: {day.holiday.name}</p>}
      {colleagues.ok ? (
        // The key closes the lines again whenever another day is picked.
        <ColleagueLines
          key={day.date}
          roster={colleagues.roster}
          date={day.date}
          text={pickedDayText(day.kind === 'work')}
        />
      ) : (
        <p className="colleagues__note">{COLLEAGUES_ERROR}</p>
      )}
    </>
  );
}
