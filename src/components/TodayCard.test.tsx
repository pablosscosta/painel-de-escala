import { render, screen } from '@testing-library/react';
import example from '@escala';
import type { Schedule } from '../lib/schedule';
import { validateSchedule } from '../lib/validateSchedule';
import TodayCard from './TodayCard';

const result = validateSchedule(example);
if (!result.ok) {
  throw new Error('The example schedule must be valid.');
}
const schedule: Schedule = result.schedule;

function renderAt(date: string, time: string) {
  render(<TodayCard schedule={schedule} now={{ date, time }} />);
}

function status() {
  return screen.getByRole('heading', { level: 2 });
}

describe('TodayCard', () => {
  it('shows the shift going on, its progress and the break', () => {
    renderAt('2026-12-14', '12:30');

    expect(screen.getByText('Hoje · Segunda, 14/12')).toBeInTheDocument();
    expect(status()).toHaveTextContent('Trabalhando agora · até 22:00');
    expect(screen.getByRole('progressbar', { name: 'Andamento do turno' })).toHaveAttribute(
      'aria-valuetext',
      'Passaram 2h30 das 12h do turno',
    );
    expect(screen.getByText('Intervalo 15:00–16:00')).toBeInTheDocument();
  });

  it('shows when the break ends', () => {
    renderAt('2026-12-14', '15:20');

    expect(status()).toHaveTextContent('Em intervalo · volta às 16:00');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows the next shift with a relative date after the shift', () => {
    renderAt('2026-12-14', '22:00');

    expect(status()).toHaveTextContent('Próximo turno');
    expect(screen.getByText('Quarta, 16/12, 10:00–22:00')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it("shows today's shift before it starts", () => {
    renderAt('2026-12-14', '08:00');

    expect(screen.getByText('Hoje, 10:00–22:00')).toBeInTheDocument();
  });

  it('shows a plain day off and the next shift', () => {
    renderAt('2026-12-15', '11:00');

    expect(screen.getByText('Folga hoje')).toBeInTheDocument();
    expect(screen.getByText('Amanhã, 10:00–22:00')).toBeInTheDocument();
    expect(screen.queryByText(/Feriado/)).not.toBeInTheDocument();
  });

  it('warns when the next shift falls on a holiday', () => {
    renderAt('2026-12-31', '11:00');

    expect(screen.getByText('Amanhã, 10:00–22:00 · Feriado: Confraternização')).toBeInTheDocument();
  });

  it('says it is a day off and names the holiday in text', () => {
    renderAt('2026-12-25', '11:00');

    expect(screen.getByText('Folga hoje')).toBeInTheDocument();
    expect(screen.getByText('Feriado: Natal')).toBeInTheDocument();
    expect(screen.getByText('Amanhã, 10:00–22:00')).toBeInTheDocument();
  });

  it('names the holiday on a workday', () => {
    renderAt('2027-01-01', '11:00');

    expect(screen.getByText('Feriado: Confraternização')).toBeInTheDocument();
    expect(status()).toHaveTextContent('Trabalhando agora · até 22:00');
  });

  it('shows the first shift before the period', () => {
    renderAt('2026-12-13', '18:00');

    expect(screen.queryByText('Folga hoje')).not.toBeInTheDocument();
    expect(screen.getByText('Amanhã, 10:00–22:00')).toBeInTheDocument();
  });

  it('says the schedule is over after the last shift', () => {
    renderAt('2027-01-09', '22:00');

    expect(status()).toHaveTextContent('Escala encerrada em 10/01');
  });
});
