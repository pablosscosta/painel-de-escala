import { formatDateBr, formatWeekdayDate, minutesOfDay, relativeDay } from '../lib/dates';
import { formatHours } from '../lib/hours';
import type { LocalMoment } from '../lib/now';
import type { Holiday, IsoDate, Schedule, Shift } from '../lib/schedule';
import { holidayOn, scheduleStatus, type ScheduleStatus } from '../lib/status';

interface TodayCardProps {
  schedule: Schedule;
  now: LocalMoment;
}

export default function TodayCard({ schedule, now }: TodayCardProps) {
  const status = scheduleStatus(schedule, now);

  return (
    <section className="today" aria-labelledby="today-date">
      <p className="today__date" id="today-date">
        Hoje · {formatWeekdayDate(now.date)}
      </p>
      {status.kind !== 'finished' && status.holiday && <HolidayTag holiday={status.holiday} />}
      <StatusBody schedule={schedule} status={status} today={now.date} />
    </section>
  );
}

interface StatusBodyProps {
  schedule: Schedule;
  status: ScheduleStatus;
  today: IsoDate;
}

function StatusBody({ schedule, status, today }: StatusBodyProps) {
  switch (status.kind) {
    case 'working':
      return (
        <>
          <h2 className="today__status">Trabalhando agora · até {status.current.shift.end}</h2>
          <ShiftProgress shift={status.current.shift} elapsedMinutes={status.elapsedMinutes} />
        </>
      );
    case 'onBreak':
      return (
        <>
          <h2 className="today__status">Em intervalo · volta às {status.current.shift.breakEnd}</h2>
          <ShiftProgress shift={status.current.shift} elapsedMinutes={status.elapsedMinutes} />
        </>
      );
    case 'upcoming': {
      const nextHoliday = holidayOn(schedule, status.next.date);
      return (
        <>
          {status.reason === 'dayOff' && <p className="today__note">Folga hoje</p>}
          <h2 className="today__status">Próximo turno</h2>
          <p className="today__next">
            {relativeDay(status.next.date, today)}, {status.next.shift.start}–
            {status.next.shift.end}
            {nextHoliday && ` · Feriado: ${nextHoliday.name}`}
          </p>
        </>
      );
    }
    case 'finished':
      return (
        <h2 className="today__status">
          Escala encerrada em {formatDateBr(status.periodEnd).slice(0, 5)}
        </h2>
      );
    default: {
      // Fails to compile if a new kind of status is not handled above.
      const unhandled: never = status;
      return unhandled;
    }
  }
}

function HolidayTag({ holiday }: { holiday: Holiday }) {
  return <p className="today__holiday">Feriado: {holiday.name}</p>;
}

// Timeline of the shift from start to end, with the break hatched. Percentages keep it fluid.
function ShiftProgress({ shift, elapsedMinutes }: { shift: Shift; elapsedMinutes: number }) {
  const start = minutesOfDay(shift.start);
  const total = minutesOfDay(shift.end) - start;
  const percent = (minutes: number) => `${String((minutes / total) * 100)}%`;
  const breakOffset = minutesOfDay(shift.breakStart) - start;
  const breakLength = minutesOfDay(shift.breakEnd) - minutesOfDay(shift.breakStart);

  return (
    <div className="progress">
      <div
        className="progress__track"
        role="progressbar"
        aria-label="Andamento do turno"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={elapsedMinutes}
        aria-valuetext={`Passaram ${formatHours(elapsedMinutes)} das ${formatHours(total)} do turno`}
      >
        <div className="progress__fill" style={{ width: percent(elapsedMinutes) }} />
        <div
          className="progress__break"
          style={{ left: percent(breakOffset), width: percent(breakLength) }}
        />
      </div>
      <p className="progress__legend">
        <span>{shift.start}</span>
        <span>
          Intervalo {shift.breakStart}–{shift.breakEnd}
        </span>
        <span>{shift.end}</span>
      </p>
    </div>
  );
}
