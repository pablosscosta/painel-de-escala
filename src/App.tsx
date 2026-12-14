import { formatDateBr } from './lib/dates';
import type { ValidationResult } from './lib/validateSchedule';

interface AppProps {
  schedule: ValidationResult;
}

export default function App({ schedule }: AppProps) {
  return (
    <main className="app">
      <h1 className="app__title">Painel de Escala</h1>
      <p className="app__lead">Seu horário de trabalho, claro.</p>
      {schedule.ok ? (
        <p className="app__period">
          Escala de {schedule.schedule.employee.firstName}:{' '}
          {formatDateBr(schedule.schedule.period.start)} a{' '}
          {formatDateBr(schedule.schedule.period.end)}
        </p>
      ) : (
        <p className="app__error" role="alert">
          Não consegui carregar a escala. Tente atualizar a página.
        </p>
      )}
    </main>
  );
}
