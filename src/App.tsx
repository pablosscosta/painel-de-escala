import CalendarView from './components/CalendarView';
import TodayCard from './components/TodayCard';
import WeekView from './components/WeekView';
import { useNowInSaoPaulo } from './hooks/useNowInSaoPaulo';
import { formatDateBr } from './lib/dates';
import type { ValidationResult } from './lib/validateSchedule';

interface AppProps {
  schedule: ValidationResult;
}

export default function App({ schedule }: AppProps) {
  const now = useNowInSaoPaulo();

  return (
    <main className="app">
      <h1 className="app__title">Painel de Escala</h1>
      {schedule.ok ? (
        <>
          <p className="app__period">
            Escala de {schedule.schedule.employee.firstName}:{' '}
            {formatDateBr(schedule.schedule.period.start)} a{' '}
            {formatDateBr(schedule.schedule.period.end)}
          </p>
          <TodayCard schedule={schedule.schedule} now={now} />
          <WeekView schedule={schedule.schedule} now={now} />
          <CalendarView schedule={schedule.schedule} now={now} />
        </>
      ) : (
        <p className="app__error" role="alert">
          Não consegui carregar a escala. Tente atualizar a página.
        </p>
      )}
    </main>
  );
}
