export type ScreenId = 'today' | 'week' | 'calendar';

export interface Screen {
  id: ScreenId;
  label: string;
}

// Order of the tabs on the phone and of the screens on the computer (spec 0004).
export const SCREENS: readonly Screen[] = [
  { id: 'today', label: 'Hoje' },
  { id: 'week', label: 'Semana' },
  { id: 'calendar', label: 'Mês' },
];

// Below this width the screens become tabs. One constant, so CSS classes and semantics agree.
export const DESKTOP_QUERY = '(min-width: 60rem)';

export function tabId(id: ScreenId): string {
  return `tab-${id}`;
}

export function panelId(id: ScreenId): string {
  return `panel-${id}`;
}

// Index of the tab a key moves to, following the WAI-ARIA tabs pattern; null for other keys.
export function nextTabIndex(current: number, key: string, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
