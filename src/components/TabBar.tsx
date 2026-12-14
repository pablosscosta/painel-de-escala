import { useRef, type KeyboardEvent } from 'react';
import { nextTabIndex, panelId, tabId, type Screen, type ScreenId } from '../lib/tabs';

interface TabBarProps {
  screens: readonly Screen[];
  selected: ScreenId;
  onSelect: (id: ScreenId) => void;
}

// WAI-ARIA tabs with automatic activation: arrows, Home and End move the focus and the selection;
// only the selected tab is in the Tab order (roving tabindex).
export default function TabBar({ screens, selected, onSelect }: TabBarProps) {
  const tabs = useRef(new Map<ScreenId, HTMLButtonElement>());

  function handleKeyDown(event: KeyboardEvent) {
    // Alt+← (back) and Ctrl/Cmd+Home/End belong to the browser and the system.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const current = screens.findIndex((screen) => screen.id === selected);
    const next = screens[nextTabIndex(current, event.key, screens.length) ?? -1];
    if (!next) return;

    event.preventDefault();
    onSelect(next.id);
    tabs.current.get(next.id)?.focus();
  }

  return (
    <div className="tabs" role="tablist" aria-label="Telas" onKeyDown={handleKeyDown}>
      {screens.map((screen) => {
        const isSelected = screen.id === selected;
        return (
          <button
            key={screen.id}
            ref={(element) => {
              if (element) tabs.current.set(screen.id, element);
              else tabs.current.delete(screen.id);
            }}
            type="button"
            role="tab"
            id={tabId(screen.id)}
            className="tabs__tab"
            aria-selected={isSelected}
            aria-controls={panelId(screen.id)}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => {
              onSelect(screen.id);
            }}
          >
            {screen.label}
          </button>
        );
      })}
    </div>
  );
}
