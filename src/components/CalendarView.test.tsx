import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import exampleColleagues from '@colegas';
import example from '@escala';
import type { Schedule } from '../lib/schedule';
import { validateColleagues, type ColleaguesResult } from '../lib/validateColleagues';
import { validateSchedule } from '../lib/validateSchedule';
import CalendarView from './CalendarView';

const result = validateSchedule(example);
if (!result.ok) {
  throw new Error('The example schedule must be valid.');
}
const schedule: Schedule = result.schedule;
const colleagues = validateColleagues(exampleColleagues, schedule);

function renderOn(date: string, data: ColleaguesResult = colleagues) {
  return render(
    <CalendarView schedule={schedule} colleagues={data} now={{ date, time: '11:00' }} />,
  );
}

function day(name: string | RegExp) {
  return screen.getByRole('button', { name });
}

function detail() {
  return screen.getByRole('region', { name: 'Detalhe do dia' });
}

function cellLines(name: RegExp) {
  return Array.from(day(name).children, (child) => child.textContent);
}

describe('CalendarView', () => {
  it('shows the 28 days from 14/12 to 10/01 under a title with both months', () => {
    renderOn('2026-12-20');

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Dezembro 2026 a janeiro 2027',
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(28);
    expect(buttons[0]).toHaveAccessibleName('Segunda, 14/12 · Trabalho · 10:00–22:00');
    expect(buttons[27]).toHaveAccessibleName('Domingo, 10/01 · Folga');
  });

  it('writes the shift, day off and month in the cells', () => {
    renderOn('2026-12-20');

    expect(cellLines(/^Segunda, 14\/12/)).toEqual(['14 dez', '10:00', '22:00']);
    expect(cellLines(/^Terça, 15\/12/)).toEqual(['15', 'Folga']);
    expect(cellLines(/^Sexta, 01\/01/)).toEqual(['1 jan', '10:00', '22:00', '']);
  });

  it('names holidays for screen readers and explains the dot in a legend', () => {
    renderOn('2026-12-20');

    expect(day('Sexta, 25/12 · Folga · Feriado: Natal')).toBeInTheDocument();
    expect(
      day('Sexta, 01/01 · Trabalho · 10:00–22:00 · Feriado: Confraternização'),
    ).toBeInTheDocument();
    expect(screen.getByText('Feriado', { selector: '.calendar__legend' })).toBeInTheDocument();
  });

  it('puts the holiday dot only on holidays', () => {
    const { container } = renderOn('2026-12-20');
    const dots = container.querySelectorAll('.calendar__days .calendar__dot');

    expect(dots).toHaveLength(2);
    expect(day(/^Sexta, 25\/12/)).toContainElement(dots[0] as HTMLElement);
    expect(day(/^Sexta, 01\/01/)).toContainElement(dots[1] as HTMLElement);
  });

  it('announces the day detail politely', () => {
    renderOn('2026-12-16');

    expect(detail()).toHaveAttribute('aria-live', 'polite');
  });

  it('opens with today selected and its detail', () => {
    renderOn('2026-12-16');

    const today = day(/^Hoje · Quarta, 16\/12/);
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(today).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Quarta, 16/12 · Trabalho');
  });

  it.each(['2026-12-13', '2027-01-11'])(
    'on %s, outside the period, selects nothing and asks for a tap',
    (date) => {
      renderOn(date);

      expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0);
      expect(screen.queryByRole('button', { current: 'date' })).not.toBeInTheDocument();
      expect(screen.getByText('Toque num dia para ver o horário.')).toBeInTheDocument();
    },
  );

  it('shows shift, break, hours and holiday of a tapped workday', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-13');

    await user.click(day(/^Sexta, 01\/01/));

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Sexta, 01/01 · Trabalho');
    expect(detail()).toHaveTextContent(
      'Horário: 10:00–22:00Intervalo: 15:00–16:0011h trabalhadasFeriado: Confraternização',
    );
    expect(day(/^Sexta, 01\/01/)).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows only the day off and the holiday for a tapped holiday off', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');

    await user.click(day(/^Sexta, 25\/12/));

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Sexta, 25/12 · Folga');
    expect(detail()).not.toHaveTextContent('Horário');
    expect(detail()).toHaveTextContent('Feriado: Natal');
    expect(day(/^Hoje · Segunda, 14\/12/)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  it('keeps the chosen day when the clock moves on', async () => {
    const user = userEvent.setup();
    const { rerender } = renderOn('2026-12-14');
    await user.click(day(/^Terça, 15\/12/));

    rerender(
      <CalendarView
        schedule={schedule}
        colleagues={colleagues}
        now={{ date: '2026-12-16', time: '00:00' }}
      />,
    );

    expect(day(/^Terça, 15\/12/)).toHaveAttribute('aria-pressed', 'true');
    expect(day(/^Hoje · Quarta, 16\/12/)).toHaveAttribute('aria-current', 'date');
  });

  it('selects a day with the keyboard', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-13');

    await user.tab();
    await user.keyboard('{Enter}');

    expect(day(/^Segunda, 14\/12/)).toHaveAttribute('aria-pressed', 'true');
  });

  it('leaves empty cells, not buttons, around a period that does not start on Monday', () => {
    const period = { start: '2026-12-16', end: '2026-12-22' };
    const days = schedule.days.filter(
      (entry) => entry.date >= period.start && entry.date <= period.end,
    );
    render(
      <CalendarView
        schedule={{ ...schedule, period, days }}
        colleagues={{ ok: true, roster: { shifts: {}, colleagues: [] } }}
        now={{ date: '2026-12-16', time: '11:00' }}
      />,
    );

    expect(screen.getAllByRole('button')).toHaveLength(7);
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    const hidden = Array.from(
      document.querySelectorAll('.calendar__days > li[aria-hidden="true"]'),
    );
    expect(hidden).toHaveLength(7);
    expect(hidden.every((cell) => cell.textContent === '')).toBe(true);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Dezembro 2026');
    expect(day(/^Hoje · Quarta, 16\/12/)).toHaveTextContent('16 dez');
  });
});

describe('CalendarView with the colleagues', () => {
  it('shows who works and who is off under the detail of the picked day, collapsed', () => {
    renderOn('2026-12-14');

    const working = within(detail()).getByText('Quem trabalha com você · 3 pessoas');
    expect(working.closest('details')).not.toHaveAttribute('open');
    expect(within(detail()).getByText('Quem está de folga · 1 pessoa')).toBeInTheDocument();
  });

  it('uses the day-off texts on her day off and lists the colleagues on tap', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');

    await user.click(day(/^Terça, 15\/12/));
    const working = within(detail()).getByText('Quem trabalha · 1 pessoa');
    await user.click(working);

    const workingLine = working.closest('details');
    if (!workingLine) throw new Error('The working line must be a <details>.');
    expect(within(workingLine).getByRole('listitem')).toHaveTextContent(
      'Fábio, das 14:00 às 22:00',
    );
    expect(within(detail()).getByText('Quem também está de folga · 3 pessoas')).toBeInTheDocument();
  });

  it('closes the lines again when another day is picked', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');

    await user.click(within(detail()).getByText(/^Quem trabalha com você/));
    await user.click(day(/^Quarta, 16\/12/));

    const working = within(detail()).getByText('Quem trabalha com você · 2 pessoas');
    expect(working.closest('details')).not.toHaveAttribute('open');
  });

  it('shows the holiday and then the colleagues on a holiday', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');

    await user.click(day(/^Sexta, 25\/12/));

    expect(detail()).toHaveTextContent('Feriado: Natal');
    expect(within(detail()).getByText('Quem também está de folga · 4 pessoas')).toBeInTheDocument();
  });

  it('shows the same message as Hoje when the colleagues file is invalid', () => {
    renderOn('2026-12-14', { ok: false, errors: ['shifts: x'] });

    expect(detail()).toHaveTextContent('Horário: 10:00–22:00');
    expect(
      within(detail()).getByText('Não consegui carregar quem trabalha com você.'),
    ).toBeInTheDocument();
    expect(within(detail()).queryByRole('group')).not.toBeInTheDocument();
  });
});
