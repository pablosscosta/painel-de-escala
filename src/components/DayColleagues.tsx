import { COLLEAGUES_ERROR, highlightedDayText } from '../lib/colleagueTexts';
import { relativeDayInSentence } from '../lib/dates';
import type { LocalMoment } from '../lib/now';
import type { IsoDate, Schedule } from '../lib/schedule';
import { scheduleStatus } from '../lib/status';
import type { ColleaguesResult } from '../lib/validateColleagues';
import ColleagueLines from './ColleagueLines';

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
    return <p className="colleagues__note">{COLLEAGUES_ERROR}</p>;
  }

  return (
    <ColleagueLines
      roster={colleagues.roster}
      date={date}
      text={highlightedDayText(relativeDayInSentence(date, now.date))}
    />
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
