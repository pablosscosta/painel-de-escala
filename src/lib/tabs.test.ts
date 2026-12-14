import { nextTabIndex, panelId, SCREENS, tabId } from './tabs.ts';

describe('SCREENS', () => {
  it('lists Hoje, Semana and Mês in this order', () => {
    expect(SCREENS.map((screen) => screen.label)).toEqual(['Hoje', 'Semana', 'Mês']);
  });
});

describe('tabId and panelId', () => {
  it('give each screen its own ids for aria-controls and aria-labelledby', () => {
    expect(tabId('week')).toBe('tab-week');
    expect(panelId('week')).toBe('panel-week');
  });
});

describe('nextTabIndex', () => {
  it('moves right and wraps from the last tab to the first', () => {
    expect(nextTabIndex(0, 'ArrowRight', 3)).toBe(1);
    expect(nextTabIndex(2, 'ArrowRight', 3)).toBe(0);
  });

  it('moves left and wraps from the first tab to the last', () => {
    expect(nextTabIndex(1, 'ArrowLeft', 3)).toBe(0);
    expect(nextTabIndex(0, 'ArrowLeft', 3)).toBe(2);
  });

  it('jumps to the first tab with Home and to the last with End', () => {
    expect(nextTabIndex(2, 'Home', 3)).toBe(0);
    expect(nextTabIndex(0, 'End', 3)).toBe(2);
  });

  it('ignores other keys', () => {
    expect(nextTabIndex(1, 'Enter', 3)).toBeNull();
    expect(nextTabIndex(1, 'ArrowDown', 3)).toBeNull();
  });
});
