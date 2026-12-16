import { useState, type ReactNode } from 'react';
import CalendarView from './components/CalendarView';
import DayColleagues from './components/DayColleagues';
import TabBar from './components/TabBar';
import TodayCard from './components/TodayCard';
import WeekView from './components/WeekView';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useNowInSaoPaulo } from './hooks/useNowInSaoPaulo';
import { formatDateBr } from './lib/dates';
import type { LocalMoment } from './lib/now';
import type { Schedule } from './lib/schedule';
import { DESKTOP_QUERY, panelId, SCREENS, tabId, type ScreenId } from './lib/tabs';
import type { ColleaguesResult } from './lib/validateColleagues';
import type { ValidationResult } from './lib/validateSchedule';

interface AppProps {
  schedule: ValidationResult;
  colleagues: ColleaguesResult;
}

export default function App({ schedule, colleagues }: AppProps) {
  const now = useNowInSaoPaulo();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  return (
    <main className={`app ${layoutClass(schedule.ok, isDesktop)}`}>
      <h1 className="app__title">Painel de Escala</h1>
      {schedule.ok ? (
        <>
          <p className="app__period">
            Escala de {schedule.schedule.employee.firstName}:{' '}
            {formatDateBr(schedule.schedule.period.start)} a{' '}
            {formatDateBr(schedule.schedule.period.end)}
          </p>
          <Screens
            schedule={schedule.schedule}
            colleagues={colleagues}
            now={now}
            isDesktop={isDesktop}
          />
        </>
      ) : (
        <p className="app__error" role="alert">
          Não consegui carregar a escala. Tente atualizar a página.
        </p>
      )}
    </main>
  );
}

function layoutClass(hasScreens: boolean, isDesktop: boolean): string {
  if (!hasScreens) return '';
  return isDesktop ? 'app--columns' : 'app--tabs';
}

interface ScreensProps {
  schedule: Schedule;
  colleagues: ColleaguesResult;
  now: LocalMoment;
  isDesktop: boolean;
}

// The phone shows one screen at a time behind tabs; the computer shows all of them in columns.
// The element tree is the same in both, so crossing the breakpoint keeps each screen's state.
function Screens({ schedule, colleagues, now, isDesktop }: ScreensProps) {
  const [selected, setSelected] = useState<ScreenId>('today');
  // A new tab starts at the top, not at the scroll offset left by the previous one.
  function selectScreen(id: ScreenId) {
    setSelected(id);
    window.scrollTo(0, 0);
  }
  const content: Record<ScreenId, ReactNode> = {
    today: (
      <>
        <TodayCard schedule={schedule} now={now} />
        <DayColleagues schedule={schedule} colleagues={colleagues} now={now} />
      </>
    ),
    // On the computer Mês sits beside Semana and already shows the colleagues of the picked day.
    week: (
      <WeekView
        schedule={schedule}
        roster={!isDesktop && colleagues.ok ? colleagues.roster : null}
        now={now}
      />
    ),
    calendar: <CalendarView schedule={schedule} colleagues={colleagues} now={now} />,
  };

  return (
    <>
      {isDesktop ? null : <TabBar screens={SCREENS} selected={selected} onSelect={selectScreen} />}
      <div className="app__screens">
        {SCREENS.map(({ id }) => (
          <div
            key={id}
            className={`app__screen app__screen--${id}`}
            {...(isDesktop
              ? {}
              : {
                  role: 'tabpanel',
                  id: panelId(id),
                  'aria-labelledby': tabId(id),
                  hidden: id !== selected,
                  // Hoje's only controls are the colleagues lines, which are plain text when there is
                  // nobody to list or the file is invalid; the panel keeps a Tab stop so it is always
                  // reachable.
                  tabIndex: id === 'today' ? 0 : undefined,
                })}
          >
            {content[id]}
          </div>
        ))}
      </div>
    </>
  );
}
