import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import exampleColleagues from '@colegas';
import example from '@escala';
import type { Schedule } from '../lib/schedule';
import { validateColleagues, type ColleaguesResult } from '../lib/validateColleagues';
import { validateSchedule } from '../lib/validateSchedule';
import DayColleagues from './DayColleagues';

const result = validateSchedule(example);
if (!result.ok) {
  throw new Error('The example schedule must be valid.');
}
const schedule: Schedule = result.schedule;
const colleagues = validateColleagues(exampleColleagues, schedule);

function renderAt(date: string, time: string, data: ColleaguesResult = colleagues) {
  return render(<DayColleagues schedule={schedule} colleagues={data} now={{ date, time }} />);
}

function summary() {
  return screen.getByText(/^Quem trabalha com você/);
}

function workingLine(): HTMLElement {
  const details = summary().closest('details');
  if (!details) throw new Error('The working line must be a <details>.');
  return details;
}

function offSummary() {
  return screen.getByText(/^Quem está de folga/);
}

function offLine(): HTMLElement {
  const details = offSummary().closest('details');
  if (!details) throw new Error('The day-off line must be a <details>.');
  return details;
}

describe('DayColleagues', () => {
  it('starts collapsed, with the day and how many people', () => {
    renderAt('2026-12-14', '12:00');

    expect(summary()).toHaveTextContent('Quem trabalha com você hoje · 3 pessoas');
    expect(workingLine()).not.toHaveAttribute('open');
  });

  it('expands and collapses the list, ordered by start time and name', async () => {
    const user = userEvent.setup();
    renderAt('2026-12-14', '12:00');

    await user.click(summary());
    const items = within(workingLine()).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      '08:00–16:00Bruno, das 08:00 às 16:00',
      '08:00–10:00Elisa, das 08:00 às 10:00',
      '14:00–22:00Davi, das 14:00 às 22:00',
    ]);
    expect(workingLine()).toHaveAttribute('open');

    await user.click(summary());
    expect(workingLine()).not.toHaveAttribute('open');
  });

  // jsdom does not open <details> from the keyboard; Enter and Space are checked in the browser.
  it('is reachable with the keyboard', async () => {
    const user = userEvent.setup();
    renderAt('2026-12-14', '12:00');

    await user.tab();
    expect(summary()).toHaveFocus();
  });

  it('keeps the same day during the break and before the shift', () => {
    const { unmount } = renderAt('2026-12-14', '15:30');
    expect(summary()).toHaveTextContent('Quem trabalha com você hoje · 3 pessoas');
    unmount();

    renderAt('2026-12-14', '09:00');
    expect(summary()).toHaveTextContent('Quem trabalha com você hoje · 3 pessoas');
  });

  it('follows the next shift on a day off, leaving out who works only that day', async () => {
    const user = userEvent.setup();
    renderAt('2026-12-15', '11:00');

    expect(summary()).toHaveTextContent('Quem trabalha com você amanhã · 2 pessoas');
    await user.click(summary());
    expect(within(workingLine()).queryByText('Fábio')).not.toBeInTheDocument();
  });

  it('names the day of a later shift and uses the singular', () => {
    renderAt('2026-12-16', '22:00');

    expect(summary()).toHaveTextContent('Quem trabalha com você na sexta, 18/12 · 1 pessoa');
  });

  it('says nobody else works, with nothing to expand', () => {
    renderAt('2026-12-19', '11:00');

    expect(screen.getByText('Ninguém mais trabalha amanhã.')).toBeInTheDocument();
    expect(screen.queryByText(/^Quem trabalha com você/)).not.toBeInTheDocument();
  });

  it('lists who is off on the same day, by name, below the working line', async () => {
    const user = userEvent.setup();
    renderAt('2026-12-16', '12:00');

    expect(offSummary()).toHaveTextContent('Quem está de folga hoje · 2 pessoas');
    expect(
      workingLine().compareDocumentPosition(offLine()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(offLine()).not.toHaveAttribute('open');

    await user.click(offSummary());
    expect(offLine()).toHaveAttribute('open');
    expect(
      within(offLine())
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Elisa', 'Fábio']);
  });

  it('follows the same day as the working line and uses the singular', () => {
    const { unmount } = renderAt('2026-12-15', '11:00');
    expect(offSummary()).toHaveTextContent('Quem está de folga amanhã · 2 pessoas');
    unmount();

    renderAt('2026-12-14', '12:00');
    expect(offSummary()).toHaveTextContent('Quem está de folga hoje · 1 pessoa');
  });

  it('lists everyone as off when nobody else works', () => {
    renderAt('2026-12-19', '11:00');

    expect(offSummary()).toHaveTextContent('Quem está de folga amanhã · 4 pessoas');
  });

  it('says nobody is off, with nothing to expand', () => {
    renderAt('2026-12-14', '12:00', {
      ok: true,
      roster: {
        shifts: { A: { start: '08:00', end: '16:00' } },
        colleagues: [{ firstName: 'Bruno', days: { '2026-12-14': 'A' } }],
      },
    });

    expect(screen.getByText('Ninguém de folga hoje.')).toBeInTheDocument();
    expect(screen.queryByText(/^Quem está de folga/)).not.toBeInTheDocument();
  });

  it('shows a short message when the colleagues file is invalid', () => {
    renderAt('2026-12-14', '12:00', { ok: false, errors: ['shifts: informe ao menos um turno.'] });

    expect(screen.getByText('Não consegui carregar quem trabalha com você.')).toBeInTheDocument();
    expect(screen.queryByText(/shifts:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/folga/)).not.toBeInTheDocument();
  });

  it('shows nothing once the schedule is over', () => {
    const { container } = renderAt('2027-01-10', '12:00');

    expect(container).toBeEmptyDOMElement();
  });
});
