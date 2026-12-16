import type { ReactNode } from 'react';
import {
  colleaguesOffOnDate,
  colleaguesOnDate,
  type ColleagueOnDate,
  type ColleagueRoster,
} from '../lib/colleagues';
import type { LinesText } from '../lib/colleagueTexts';
import type { IsoDate } from '../lib/schedule';

interface ColleagueLinesProps {
  roster: ColleagueRoster;
  date: IsoDate;
  text: LinesText;
}

// "Who works" and "who is off" on the date, each a line that expands into a list (specs 0005
// and 0006). The same lines in Hoje, Semana and Mês.
export default function ColleagueLines({ roster, date, text }: ColleagueLinesProps) {
  const working = colleaguesOnDate(roster, date);
  const off = colleaguesOffOnDate(roster, date);

  return (
    <div className="colleagues-group">
      <PeopleLine title={text.working} count={working.length} emptyText={text.noneWorking}>
        {working.map((colleague, index) => (
          <ColleagueItem key={`${colleague.firstName}-${String(index)}`} colleague={colleague} />
        ))}
      </PeopleLine>
      <PeopleLine title={text.off} count={off.length} emptyText={text.noneOff}>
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
