import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import exampleColleagues from '@colegas';
import example from '@escala';
import type { ColleagueRoster } from '../lib/colleagues';
import type { Schedule } from '../lib/schedule';
import { validateColleagues } from '../lib/validateColleagues';
import { validateSchedule } from '../lib/validateSchedule';
import WeekView from './WeekView';

const result = validateSchedule(example);
if (!result.ok) {
  throw new Error('The example schedule must be valid.');
}
const schedule: Schedule = result.schedule;
const colleagues = validateColleagues(exampleColleagues, schedule);
if (!colleagues.ok) {
  throw new Error('The example colleagues must be valid.');
}
const roster: ColleagueRoster = colleagues.roster;

function renderOn(date: string, withRoster: ColleagueRoster | null = null) {
  return render(<WeekView schedule={schedule} roster={withRoster} now={{ date, time: '11:00' }} />);
}

function title() {
  return screen.getByRole('heading', { level: 2 });
}

function rows() {
  return within(screen.getByRole('list')).getAllByRole('listitem');
}

describe('WeekView', () => {
  it("opens on today's week with 7 labeled days and the week total", () => {
    renderOn('2026-12-14');

    expect(title()).toHaveTextContent('Semana 1 de 4 · 14/12 a 20/12');
    expect(screen.getByText('44h trabalhadas')).toBeInTheDocument();
    expect(rows()).toHaveLength(7);
    expect(rows()[0]).toHaveTextContent('Segunda, 14/12 · Trabalho · 10:00–22:00');
    expect(rows()[1]).toHaveTextContent('Terça, 15/12 · Folga');
    expect(rows()[6]).toHaveTextContent('Domingo, 20/12');
  });

  it('marks today in text and for screen readers', () => {
    renderOn('2026-12-15');

    const today = rows()[1];
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(today).toHaveTextContent('Hoje · Terça, 15/12');
    expect(rows().filter((row) => row.hasAttribute('aria-current'))).toHaveLength(1);
  });

  it('shows holidays in text on days off and on workdays', () => {
    renderOn('2026-12-31');

    expect(title()).toHaveTextContent('Semana 3 de 4 · 28/12 a 03/01');
    expect(rows()[4]).toHaveTextContent(
      'Sexta, 01/01 · Trabalho · 10:00–22:00Feriado: Confraternização',
    );
  });

  it('moves between the 4 weeks and disables the arrows at the ends', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');
    const previous = screen.getByRole('button', { name: 'Semana anterior' });
    const next = screen.getByRole('button', { name: 'Próxima semana' });

    expect(previous).toHaveAttribute('aria-disabled', 'true');
    await user.click(previous);
    expect(title()).toHaveTextContent('Semana 1 de 4');

    await user.click(next);
    expect(title()).toHaveTextContent('Semana 2 de 4 · 21/12 a 27/12');
    expect(screen.getByText('33h trabalhadas')).toBeInTheDocument();
    expect(rows()[4]).toHaveTextContent('Sexta, 25/12 · FolgaFeriado: Natal');
    expect(screen.queryByText(/^Hoje/)).not.toBeInTheDocument();

    await user.click(next);
    await user.click(next);
    expect(title()).toHaveTextContent('Semana 4 de 4 · 04/01 a 10/01');
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await user.click(next);
    expect(title()).toHaveTextContent('Semana 4 de 4');

    await user.click(previous);
    expect(title()).toHaveTextContent('Semana 3 de 4');
  });

  it('works with the keyboard', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14');

    await user.tab();
    expect(screen.getByRole('button', { name: 'Semana anterior' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Próxima semana' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(title()).toHaveTextContent('Semana 2 de 4');
  });

  it('keeps the chosen week when the clock moves on', async () => {
    const user = userEvent.setup();
    const { rerender } = renderOn('2026-12-20');

    await user.click(screen.getByRole('button', { name: 'Semana anterior' }));
    rerender(
      <WeekView schedule={schedule} roster={null} now={{ date: '2026-12-21', time: '00:00' }} />,
    );

    expect(title()).toHaveTextContent('Semana 1 de 4');
    expect(screen.queryByText(/^Hoje/)).not.toBeInTheDocument();
  });

  it('moves the today highlight with the clock', () => {
    const { rerender } = renderOn('2026-12-14');

    rerender(
      <WeekView schedule={schedule} roster={null} now={{ date: '2026-12-15', time: '00:00' }} />,
    );

    expect(rows()[0]).not.toHaveAttribute('aria-current');
    expect(rows()[1]).toHaveAttribute('aria-current', 'date');
  });

  it.each([
    ['2026-12-14', 'Semana 1 de 4', '44h trabalhadas'],
    ['2026-12-21', 'Semana 2 de 4', '33h trabalhadas'],
    ['2026-12-28', 'Semana 3 de 4', '44h trabalhadas'],
    ['2027-01-04', 'Semana 4 de 4', '33h trabalhadas'],
  ])('on %s shows %s with %s', (today, week, total) => {
    renderOn(today);

    expect(title()).toHaveTextContent(week);
    expect(screen.getByText(total)).toBeInTheDocument();
  });

  it('opens on the first week before the period and the last one after it', () => {
    const { unmount } = renderOn('2026-12-13');
    expect(title()).toHaveTextContent('Semana 1 de 4');
    expect(screen.queryByText(/^Hoje/)).not.toBeInTheDocument();
    unmount();

    renderOn('2027-01-11');
    expect(title()).toHaveTextContent('Semana 4 de 4');
  });

  it('labels days outside the period without hours', () => {
    const days = schedule.days.filter((day) => day.date >= '2026-12-16');
    const period = { start: '2026-12-16', end: schedule.period.end };
    render(
      <WeekView
        schedule={{ ...schedule, days, period }}
        roster={null}
        now={{ date: '2026-12-16', time: '09:00' }}
      />,
    );

    expect(rows()[0]).toHaveTextContent('Segunda, 14/12 · Fora da escala');
    expect(screen.getByText('33h trabalhadas')).toBeInTheDocument();
  });
});

describe('WeekView with the colleagues', () => {
  // The day row is the <summary>; its <details> is the expandable day.
  function dayLine(name: RegExp): HTMLElement {
    const details = screen.getByText(name).closest('details');
    if (!details) throw new Error('The day must be a <details>.');
    return details;
  }

  // Only the days themselves, not the colleagues lines nested inside them.
  function expandableDays() {
    return screen
      .getAllByRole('group')
      .filter((group) => group.getAttribute('name') === 'semana-dia');
  }

  it('keeps the closed days as they were, each with its own expandable line', () => {
    renderOn('2026-12-14', roster);

    expect(screen.getByText('44h trabalhadas')).toBeInTheDocument();
    const days = expandableDays();
    expect(days).toHaveLength(7);
    // jsdom does not close the other days of a named group; the shared name is what makes the
    // browser keep one day open at a time, and that is checked in the browser.
    for (const day of days) {
      expect(day).toHaveAttribute('name', 'semana-dia');
      expect(day).not.toHaveAttribute('open');
    }
    expect(days[0]).toHaveTextContent('Segunda, 14/12 · Trabalho · 10:00–22:00');
  });

  it('shows who works with her and who is off under a workday', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14', roster);

    await user.click(screen.getByText('Segunda, 14/12'));

    const day = dayLine(/Segunda, 14\/12/);
    expect(day).toHaveAttribute('open');
    expect(within(day).getByText('Quem trabalha com você · 3 pessoas')).toBeInTheDocument();
    expect(within(day).getByText('Quem está de folga · 1 pessoa')).toBeInTheDocument();
  });

  it('says who also has the day off on her day off, without listing her', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14', roster);

    await user.click(screen.getByText('Terça, 15/12'));

    const day = dayLine(/Terça, 15\/12/);
    expect(within(day).getByText('Quem trabalha · 1 pessoa')).toBeInTheDocument();
    const offSummary = within(day).getByText('Quem também está de folga · 3 pessoas');
    await user.click(offSummary);
    const offLine = offSummary.closest('details');
    if (!offLine) throw new Error('The day-off line must be a <details>.');
    const off = within(offLine)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(off).toEqual(['Bruno', 'Davi', 'Elisa']);
  });

  it('says so in plain text when nobody else works that day', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14', roster);

    await user.click(screen.getByText('Domingo, 20/12'));

    const day = dayLine(/Domingo, 20\/12/);
    expect(within(day).getByText('Ninguém mais trabalha nesse dia.')).toBeInTheDocument();
    expect(within(day).getByText('Quem está de folga · 4 pessoas')).toBeInTheDocument();
  });

  it('closes the open day when the week changes', async () => {
    const user = userEvent.setup();
    renderOn('2026-12-14', roster);

    await user.click(screen.getByText('Segunda, 14/12'));
    await user.click(screen.getByRole('button', { name: 'Próxima semana' }));
    await user.click(screen.getByRole('button', { name: 'Semana anterior' }));

    expect(dayLine(/Segunda, 14\/12/)).not.toHaveAttribute('open');
  });

  it('leaves days outside the period as plain rows', () => {
    const days = schedule.days.filter((day) => day.date >= '2026-12-16');
    const period = { start: '2026-12-16', end: schedule.period.end };
    render(
      <WeekView
        schedule={{ ...schedule, days, period }}
        roster={roster}
        now={{ date: '2026-12-16', time: '09:00' }}
      />,
    );

    expect(expandableDays()).toHaveLength(5);
    const monday = screen.getByText('Segunda, 14/12').closest('li');
    expect(monday?.querySelector('details')).toBeNull();
  });
});
