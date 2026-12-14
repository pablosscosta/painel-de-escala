import { render, screen } from '@testing-library/react';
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
});
