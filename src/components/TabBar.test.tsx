import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { SCREENS, type ScreenId } from '../lib/tabs';
import TabBar from './TabBar';

function Harness({ initial = 'today' }: { initial?: ScreenId }) {
  const [selected, setSelected] = useState<ScreenId>(initial);
  return <TabBar screens={SCREENS} selected={selected} onSelect={setSelected} />;
}

function tab(name: string) {
  return screen.getByRole('tab', { name });
}

describe('TabBar', () => {
  it('shows the three tabs as a named tab list, linked to their panels', () => {
    render(<Harness />);

    expect(screen.getByRole('tablist', { name: 'Telas' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((element) => element.textContent)).toEqual([
      'Hoje',
      'Semana',
      'Mês',
    ]);
    expect(tab('Semana')).toHaveAttribute('aria-controls', 'panel-week');
    expect(tab('Semana')).toHaveAttribute('id', 'tab-week');
  });

  it('marks only the selected tab and keeps only it in the Tab order', () => {
    render(<Harness />);

    expect(tab('Hoje')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Hoje')).toHaveAttribute('tabindex', '0');
    expect(tab('Semana')).toHaveAttribute('aria-selected', 'false');
    expect(tab('Semana')).toHaveAttribute('tabindex', '-1');
  });

  it('selects a tab on click', async () => {
    render(<Harness />);

    await userEvent.click(tab('Mês'));

    expect(tab('Mês')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Hoje')).toHaveAttribute('aria-selected', 'false');
  });

  it('moves the focus and the selection with the arrows, wrapping at the ends', async () => {
    render(<Harness />);
    await userEvent.tab();
    expect(tab('Hoje')).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Semana')).toHaveFocus();
    expect(tab('Semana')).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(tab('Mês')).toHaveFocus();
    expect(tab('Mês')).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Hoje')).toHaveFocus();
  });

  it('jumps to the first tab with Home and to the last with End', async () => {
    render(<Harness initial="week" />);
    await userEvent.tab();
    expect(tab('Semana')).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(tab('Mês')).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(tab('Hoje')).toHaveFocus();
    expect(tab('Hoje')).toHaveAttribute('aria-selected', 'true');
  });

  it('leaves arrows with Alt, Ctrl or Meta to the browser', async () => {
    render(<Harness />);
    await userEvent.tab();

    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}{Control>}{End}{/Control}');
    await userEvent.keyboard('{Meta>}{ArrowLeft}{/Meta}');

    expect(tab('Hoje')).toHaveFocus();
    expect(tab('Hoje')).toHaveAttribute('aria-selected', 'true');
  });

  it('ignores other keys', async () => {
    render(<Harness />);
    await userEvent.tab();

    await userEvent.keyboard('{ArrowDown}');

    expect(tab('Hoje')).toHaveFocus();
    expect(tab('Hoje')).toHaveAttribute('aria-selected', 'true');
  });
});
