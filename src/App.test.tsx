import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import exampleColleagues from '@colegas';
import example from '@escala';
import App from './App';
import { COLLEAGUES_NOT_CHECKED } from './data/loadColleagues';
import { validateColleagues } from './lib/validateColleagues';
import { validateSchedule } from './lib/validateSchedule';
import { setViewportWidth } from './test/matchMedia';

function todayStatus() {
  const card = screen.getByRole('region', { name: /^Hoje/ });
  return within(card).getByRole('heading', { level: 2 });
}

function exampleData() {
  const schedule = validateSchedule(example);
  if (!schedule.ok) {
    throw new Error('The example schedule must be valid.');
  }
  return { schedule, colleagues: validateColleagues(exampleColleagues, schedule.schedule) };
}

describe('App', () => {
  it('shows the product name as the main heading', () => {
    render(<App {...exampleData()} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Painel de Escala' })).toBeInTheDocument();
  });

  it('shows whose schedule it is and its period', () => {
    render(<App {...exampleData()} />);

    expect(screen.getByText('Escala de Ana: 14/12/2026 a 10/01/2027')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a friendly message instead of breaking when the schedule is invalid', () => {
    render(
      <App
        schedule={{ ok: false, errors: ['days: falta o dia 2026-12-15.'] }}
        colleagues={COLLEAGUES_NOT_CHECKED}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não consegui carregar a escala. Tente atualizar a página.',
    );
    expect(screen.queryByText(/days:/)).not.toBeInTheDocument();
  });

  it('shows the Today card on the Brasília clock and keeps it up to date', () => {
    vi.useFakeTimers();
    // 09:59 in Brasília, one minute before the shift.
    vi.setSystemTime(new Date('2026-12-14T12:59:00Z'));

    render(<App {...exampleData()} />);
    expect(todayStatus()).toHaveTextContent('Próximo turno');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(todayStatus()).toHaveTextContent('Trabalhando agora · até 22:00');
  });

  it('catches up with the clock when the page becomes visible again', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:59:00Z'));
    render(<App {...exampleData()} />);

    // The tab was frozen in the background: time moved on, but no timer fired.
    vi.setSystemTime(new Date('2026-12-14T13:20:00Z'));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(todayStatus()).toHaveTextContent('Trabalhando agora · até 22:00');
  });

  it('shows the week view below the Today card', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:59:00Z'));
    render(<App {...exampleData()} />);

    expect(
      screen.getByRole('heading', { name: 'Semana 1 de 4 · 14/12 a 20/12' }),
    ).toBeInTheDocument();
  });

  it('shows no week view when the schedule is invalid', () => {
    render(<App schedule={{ ok: false, errors: ['x'] }} colleagues={COLLEAGUES_NOT_CHECKED} />);

    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('shows no tabs when the schedule is invalid, even on a phone', () => {
    setViewportWidth(360);
    render(<App schedule={{ ok: false, errors: ['x'] }} colleagues={COLLEAGUES_NOT_CHECKED} />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});

describe('App and the colleagues', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // Monday 14/12, 12:00 in Brasília: Ana is working.
    vi.setSystemTime(new Date('2026-12-14T15:00:00Z'));
  });

  it('shows who else works today right under the Today card', () => {
    render(<App {...exampleData()} />);

    const line = screen.getByText('Quem trabalha com você hoje · 3 pessoas');
    const card = screen.getByRole('region', { name: /^Hoje/ });
    expect(card.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(card).not.toContainElement(line);
  });

  it('keeps the schedule working when the colleagues file is invalid', () => {
    const { schedule } = exampleData();
    render(<App schedule={schedule} colleagues={{ ok: false, errors: ['shifts: x'] }} />);

    expect(todayStatus()).toHaveTextContent('Trabalhando agora · até 22:00');
    // Under the Hoje card and in the Mês detail; the Semana days stay plain rows.
    expect(screen.getAllByText('Não consegui carregar quem trabalha com você.')).toHaveLength(2);
    expect(document.querySelector('.week details')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('App on a phone', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // Wednesday 16/12, 09:00 in Brasília.
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    setViewportWidth(360);
  });

  function panel(name: string) {
    return screen.getByRole('tabpanel', { name });
  }

  it('opens on the Hoje tab, showing only the Today card', () => {
    render(<App {...exampleData()} />);

    expect(screen.getByRole('tab', { name: 'Hoje' })).toHaveAttribute('aria-selected', 'true');
    expect(panel('Hoje')).toContainElement(todayStatus());
    expect(screen.queryByRole('heading', { name: /^Semana 1 de 4/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /^Dezembro/ })).not.toBeInTheDocument();
  });

  it('shows one screen at a time when switching tabs', async () => {
    render(<App {...exampleData()} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Semana' }));
    expect(panel('Semana')).toBeVisible();
    expect(screen.queryByRole('region', { name: /^Hoje/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Mês' }));
    expect(
      within(panel('Mês')).getByRole('heading', { name: 'Dezembro 2026 a janeiro 2027' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tabpanel', { name: 'Semana' })).not.toBeInTheDocument();
  });

  it('keeps the chosen week and day when leaving a tab and coming back', async () => {
    render(<App {...exampleData()} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Semana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Próxima semana' }));
    await userEvent.click(screen.getByRole('tab', { name: 'Mês' }));
    await userEvent.click(screen.getByRole('button', { name: /^Sexta, 25\/12/ }));

    await userEvent.click(screen.getByRole('tab', { name: 'Semana' }));
    expect(screen.getByRole('heading', { name: /^Semana 2 de 4/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Mês' }));
    expect(screen.getByRole('button', { name: /^Sexta, 25\/12/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('starts a newly chosen tab at the top of the page', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo');
    render(<App {...exampleData()} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Mês' }));

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('puts the Hoje panel right after the tabs in the Tab order', async () => {
    render(<App {...exampleData()} />);

    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Hoje' })).toHaveFocus();
    await userEvent.tab();
    expect(panel('Hoje')).toHaveFocus();
  });

  it('goes from the Semana tab straight to the first control of the week', async () => {
    render(<App {...exampleData()} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Semana' }));

    await userEvent.tab();

    expect(screen.getByRole('button', { name: 'Semana anterior' })).toHaveFocus();
  });

  it('drops the tabs and keeps the state when the screen gets wide', async () => {
    render(<App {...exampleData()} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Semana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Próxima semana' }));

    act(() => {
      setViewportWidth(1280);
    });
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Semana 2 de 4/ })).toBeInTheDocument();

    act(() => {
      setViewportWidth(360);
    });
    expect(screen.getByRole('tab', { name: 'Semana' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('App on a computer', () => {
  it('shows Hoje, Semana and Mês together, in this Tab order, with no tabs', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    render(<App {...exampleData()} />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    expect(todayStatus()).toBeVisible();
    expect(screen.getByRole('heading', { name: /^Semana 1 de 4/ })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Dezembro 2026 a janeiro 2027' })).toBeVisible();

    // Hoje's only controls are the colleagues lines, under the card.
    await userEvent.tab();
    expect(screen.getByText(/^Quem trabalha com você hoje/)).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByText(/^Quem está de folga hoje/)).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Semana anterior' })).toHaveFocus();
  });

  it('shows the colleagues of a day only in the Mês detail, not in the Semana', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date('2026-12-16T12:00:00Z'));
    render(<App {...exampleData()} />);

    const week = screen.getByRole('region', { name: /^Semana 1 de 4/ });
    expect(within(week).queryByRole('group')).not.toBeInTheDocument();
    const detail = screen.getByRole('region', { name: 'Detalhe do dia' });
    expect(within(detail).getByText('Quem trabalha com você · 2 pessoas')).toBeInTheDocument();
  });
});
