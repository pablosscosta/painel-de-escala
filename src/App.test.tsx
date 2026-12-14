import { act, render, screen } from '@testing-library/react';
import example from '@escala';
import App from './App';
import { validateSchedule } from './lib/validateSchedule';

describe('App', () => {
  it('shows the product name as the main heading', () => {
    render(<App schedule={validateSchedule(example)} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Painel de Escala' })).toBeInTheDocument();
  });

  it('shows whose schedule it is and its period', () => {
    render(<App schedule={validateSchedule(example)} />);

    expect(screen.getByText('Escala de Ana: 14/12/2026 a 10/01/2027')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a friendly message instead of breaking when the schedule is invalid', () => {
    render(<App schedule={{ ok: false, errors: ['days: falta o dia 2026-12-15.'] }} />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não consegui carregar a escala. Tente atualizar a página.',
    );
    expect(screen.queryByText(/days:/)).not.toBeInTheDocument();
  });

  it('shows the Today card on the Brasília clock and keeps it up to date', () => {
    vi.useFakeTimers();
    // 09:59 in Brasília, one minute before the shift.
    vi.setSystemTime(new Date('2026-12-14T12:59:00Z'));

    render(<App schedule={validateSchedule(example)} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Próximo turno');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Trabalhando agora · até 22:00',
    );
  });

  it('catches up with the clock when the page becomes visible again', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:59:00Z'));
    render(<App schedule={validateSchedule(example)} />);

    // The tab was frozen in the background: time moved on, but no timer fired.
    vi.setSystemTime(new Date('2026-12-14T13:20:00Z'));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Trabalhando agora · até 22:00',
    );
  });
});
