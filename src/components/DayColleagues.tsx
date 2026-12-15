import type { ReactNode } from 'react';
import { colleaguesOffOnDate, colleaguesOnDate, type ColleagueOnDate } from '../lib/colleagues';
import { relativeDayInSentence } from '../lib/dates';
import type { LocalMoment } from '../lib/now';
import type { IsoDate, Schedule } from '../lib/schedule';
import { scheduleStatus } from '../lib/status';
import type { ColleaguesResult } from '../lib/validateColleagues';

interface DayColleaguesProps {
  schedule: Schedule;
  colleagues: ColleaguesResult;
  now: LocalMoment;
}

// Who else works and who is off on the day of the shift the Hoje card highlights (docs/specs/0005,
// roadmap item 7). Collapsed by default, so the card keeps answering "what now?" first.
export default function DayColleagues({ schedule, colleagues, now }: DayColleaguesProps) {
  const date = highlightedDate(schedule, now);
  if (date === null) {
    return null;
  }
  if (!colleagues.ok) {
    return <p className="colleagues__note">Não consegui carregar quem trabalha com você.</p>;
  }

  const day = relativeDayInSentence(date, now.date);
  const working = colleaguesOnDate(colleagues.roster, date);
  const off = colleaguesOffOnDate(colleagues.roster, date);

  return (
    <div className="colleagues-group">
      <PeopleLine
        title={`Quem trabalha com você ${day}`}
        count={working.length}
        emptyText={`Ninguém mais trabalha ${day}.`}
      >
        {working.map((colleague, index) => (
          <ColleagueItem key={`${colleague.firstName}-${String(index)}`} colleague={colleague} />
        ))}
      </PeopleLine>
      <PeopleLine
        title={`Quem está de folga ${day}`}
        count={off.length}
        emptyText={`Ninguém de folga ${day}.`}
      >
        {off.map((firstName, index) => (
          <li key={`${firstName}-${String(index)}`} className="colleagues__item">
            <span className="colleagues__name">{firstName}</span>
          </li>
        ))}
      </PeopleLine>
    </div>
  );
}

interface PeopleLineProps {
  title: string;
  count: number;
  emptyText: string;
  children: ReactNode;
}

// A line that expands into a list, or plain text when there is nobody to list.
function PeopleLine({ title, count, emptyText, children }: PeopleLineProps) {
  if (count === 0) {
    return <p className="colleagues__note">{emptyText}</p>;
  }
  return (
    <details className="colleagues">
      <summary className="colleagues__summary">
        {title} · {peopleCount(count)}
      </summary>
      <ul className="colleagues__list">{children}</ul>
    </details>
  );
}

// The day of the shift going on or of the next one; null when the schedule is over.
function highlightedDate(schedule: Schedule, now: LocalMoment): IsoDate | null {
  const status = scheduleStatus(schedule, now);
  switch (status.kind) {
    case 'working':
    case 'onBreak':
      return status.current.date;
    case 'upcoming':
      return status.next.date;
    case 'finished':
      return null;
    default: {
      // Fails to compile if a new kind of status is not handled above.
      const unhandled: never = status;
      return unhandled;
    }
  }
}

function peopleCount(count: number): string {
  return count === 1 ? '1 pessoa' : `${String(count)} pessoas`;
}

function ColleagueItem({ colleague }: { colleague: ColleagueOnDate }) {
  const { firstName, start, end } = colleague;
  // The screen shows the hours first, as a column; a screen reader hears the name first.
  return (
    <li className="colleagues__item">
      <span className="colleagues__hours" aria-hidden="true">
        {start}–{end}
      </span>
      <span className="colleagues__name">{firstName}</span>
      <span className="visually-hidden">
        , das {start} às {end}
      </span>
    </li>
  );
}
